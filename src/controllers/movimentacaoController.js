const { body, validationResult } = require('express-validator');
const { Movimentacao, MovimentacaoItem, Item, Department, Supplier, User } = require('../models');
const { v4: uuidv4 } = require('uuid');
const puppeteer = require('puppeteer');

const createValidators = [
  body('tipo').isIn(['ENTRADA', 'SAIDA']).withMessage('Tipo deve ser ENTRADA ou SAIDA'),
  body('itens').isArray({ min: 1 }).withMessage('Deve ter pelo menos um item'),
  body('itens.*.item_id').isInt({ min: 1 }).withMessage('ID do item é obrigatório'),
  body('itens.*.quantidade').isInt({ min: 1 }).withMessage('Quantidade deve ser maior que zero'),
  body('itens.*.unidade_medida').notEmpty().withMessage('Unidade de medida é obrigatória'),
  body('itens.*.tipo_item').notEmpty().withMessage('Tipo do item é obrigatório'),
  body('departamento_id').optional().custom((value) => {
    if (value === null || value === undefined || value === '') return true;
    return Number.isInteger(Number(value)) && Number(value) > 0;
  }).withMessage('ID do departamento deve ser um número válido'),
  body('fornecedor_id').optional().custom((value) => {
    if (value === null || value === undefined || value === '') return true;
    return Number.isInteger(Number(value)) && Number(value) > 0;
  }).withMessage('ID do fornecedor deve ser um número válido'),
  body('usuario_solicitante').optional().custom((value) => {
    if (value === null || value === undefined || value === '') return true;
    return typeof value === 'string';
  }).withMessage('Usuário solicitante deve ser uma string'),
  body('numero_pedido').optional().custom((value) => {
    if (value === null || value === undefined || value === '') return true;
    return typeof value === 'string';
  }).withMessage('Número do pedido deve ser uma string'),
  body('numero_nf').optional().custom((value) => {
    if (value === null || value === undefined || value === '') return true;
    return typeof value === 'string';
  }).withMessage('Número da NF deve ser uma string'),
  body('observacoes').optional().custom((value) => {
    if (value === null || value === undefined || value === '') return true;
    return typeof value === 'string';
  }).withMessage('Observações devem ser uma string'),
];

async function create(req, res) {
  console.log('🔍 MovimentacaoController: Dados recebidos:', JSON.stringify(req.body, null, 2));
  
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('❌ MovimentacaoController: Erros de validação:', errors.array());
    return res.status(400).json({ errors: errors.array() });
  }
  
  const transaction = await Movimentacao.sequelize.transaction();
  
  try {
    const { tipo, itens, usuario_solicitante, numero_pedido, numero_nf, observacoes, departamento_id, fornecedor_id } = req.body;
    const usuario_id = req.user.id;
    
    // Gerar código único para a movimentação
    const codigo = `MOV-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    
    // Criar a movimentação
    const movimentacao = await Movimentacao.create({
      codigo,
      tipo,
      usuario_id,
      usuario_solicitante,
      numero_pedido,
      numero_nf,
      observacoes,
      departamento_id,
      fornecedor_id,
      data_movimentacao: new Date()
    }, { transaction });
    
    // Processar cada item da movimentação
    for (const itemData of itens) {
      const { item_id, quantidade, valor_unitario, valor_total, unidade_medida, tipo_item, tamanho } = itemData;
      
      // Verificar se o item existe
      const item = await Item.findByPk(item_id, { transaction });
      if (!item) {
        throw new Error(`Item com ID ${item_id} não encontrado`);
      }
      
      // Para saída, verificar se há quantidade suficiente
      if (tipo === 'SAIDA') {
        if (item.quantidade_atual < quantidade) {
          throw new Error(`Quantidade insuficiente para o item ${item.nome}. Disponível: ${item.quantidade_atual}, Solicitado: ${quantidade}`);
        }
        
        // Validação específica para uniformes
        if (tipo_item === 'UNIFORMES') {
          // 1. Verificar se o departamento informado existe
          if (!departamento_id) {
            throw new Error('Departamento é obrigatório para movimentação de uniformes');
          }
          
          // 2. Verificar se o item é do tipo uniformes (já verificado na condição if)
          
          // 3. Verificar se o departamento informado tem aquele item cadastrado
          if (item.departamento_id !== departamento_id) {
            throw new Error('Item não cadastrado para este setor');
          }
          
          // 4. Verificar se o departamento informado tem a quantidade do item solicitado
          // Buscar movimentações anteriores para calcular estoque por departamento
          const movimentacoesAnteriores = await MovimentacaoItem.findAll({
            where: {
              item_id: item_id,
              departamento_id: departamento_id,
              ...(tamanho && { tamanho: tamanho })
            },
            include: [{
              model: Movimentacao,
              as: 'movimentacao',
              attributes: ['tipo']
            }],
            transaction
          });
          
          // Calcular quantidade disponível no departamento
          let quantidadeDisponivelDepartamento = 0;
          movimentacoesAnteriores.forEach(mov => {
            if (mov.movimentacao.tipo === 'ENTRADA') {
              quantidadeDisponivelDepartamento += mov.quantidade;
            } else if (mov.movimentacao.tipo === 'SAIDA') {
              quantidadeDisponivelDepartamento -= mov.quantidade;
            }
          });
          
          if (quantidadeDisponivelDepartamento < quantidade) {
            throw new Error('O departamento informado não possui essa quantidade solicitada');
          }
        }
      }
      
      // Verificar se departamento existe (se fornecido)
      if (departamento_id) {
        const departamento = await Department.findByPk(departamento_id, { transaction });
        if (!departamento) {
          throw new Error(`Departamento com ID ${departamento_id} não encontrado`);
        }
      }
      
      // Verificar se fornecedor existe (se fornecido)
      if (fornecedor_id) {
        const fornecedor = await Supplier.findByPk(fornecedor_id, { transaction });
        if (!fornecedor) {
          throw new Error(`Fornecedor com ID ${fornecedor_id} não encontrado`);
        }
      }
      
      // Criar item da movimentação
      await MovimentacaoItem.create({
        movimentacao_id: movimentacao.id,
        item_id,
        quantidade,
        valor_unitario,
        valor_total,
        unidade: unidade_medida,
        tipo_item,
        departamento_id: departamento_id,
        fornecedor_id: fornecedor_id,
        tamanho
      }, { transaction });
      
      // Atualizar quantidade do item no estoque
      if (tipo === 'ENTRADA') {
        await item.update({ 
          quantidade_atual: item.quantidade_atual + quantidade 
        }, { transaction });
      } else if (tipo === 'SAIDA') {
        await item.update({ 
          quantidade_atual: item.quantidade_atual - quantidade 
        }, { transaction });
      }
    }
    
    await transaction.commit();
    
    // Buscar a movimentação criada com todos os relacionamentos
    const movimentacaoCompleta = await Movimentacao.findByPk(movimentacao.id, {
      include: [
        { model: User, as: 'usuario', attributes: ['id', 'nome', 'email'] },
        { 
          model: MovimentacaoItem, 
          as: 'itens',
          include: [
            { model: Item, as: 'item', attributes: ['id', 'nome', 'tipo_item'] },
            { model: Department, as: 'departamento', attributes: ['id', 'nome'] },
            { model: Supplier, as: 'fornecedor', attributes: ['id', 'nome'] }
          ]
        }
      ]
    });
    
    res.status(201).json(movimentacaoCompleta);
  } catch (err) {
    await transaction.rollback();
    res.status(400).json({ message: err.message });
  }
}

async function list(req, res) {
  try {
    const { page = 1, limit = 10, tipo, status } = req.query;
    const offset = (page - 1) * limit;
    
    const where = {};
    if (tipo) where.tipo = tipo;
    if (status) where.status = status;
    
    // Contar total de movimentações separadamente para evitar problemas com JOINs
    const totalCount = await Movimentacao.count({ where });
    
    // Buscar movimentações com relacionamentos
    const movimentacoes = await Movimentacao.findAll({
      where,
      include: [
        { model: User, as: 'usuario', attributes: ['id', 'nome', 'email'] },
        { model: Department, as: 'departamento', attributes: ['id', 'nome'] },
        { model: Supplier, as: 'fornecedor', attributes: ['id', 'nome'] },
        { 
          model: MovimentacaoItem, 
          as: 'itens',
          include: [
            { model: Item, as: 'item', attributes: ['id', 'nome', 'tipo_item'] },
            { model: Department, as: 'departamento', attributes: ['id', 'nome'] },
            { model: Supplier, as: 'fornecedor', attributes: ['id', 'nome'] }
          ]
        }
      ],
      order: [['data_movimentacao', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
    
    // Formatar dados para incluir data de solicitação formatada
    const formattedData = movimentacoes.map(movimentacao => {
      const data = movimentacao.toJSON();
      // Adicionar campo data_solicitacao formatada
      try {
        if (data.data_movimentacao) {
          const date = new Date(data.data_movimentacao);
          data.data_solicitacao = date.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          });
        } else {
          data.data_solicitacao = 'Data não disponível';
        }
      } catch (error) {
        console.error('Erro ao formatar data:', error);
        data.data_solicitacao = 'Erro na formatação';
      }
      return data;
    });

    const response = {
      data: formattedData,
      total: totalCount,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(totalCount / limit)
    };
    
    console.log('📋 MovimentacaoController: Resposta da listagem:', JSON.stringify(response, null, 2));
    res.json(response);
  } catch (err) {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
}

async function getById(req, res) {
  try {
    const movimentacao = await Movimentacao.findByPk(req.params.id, {
      include: [
        { model: User, as: 'usuario', attributes: ['id', 'nome', 'email'] },
        { 
          model: MovimentacaoItem, 
          as: 'itens',
          include: [
            { model: Item, as: 'item', attributes: ['id', 'nome', 'tipo_item', 'quantidade_atual'] },
            { model: Department, as: 'departamento', attributes: ['id', 'nome'] },
            { model: Supplier, as: 'fornecedor', attributes: ['id', 'nome'] }
          ]
        }
      ]
    });
    
    if (!movimentacao) {
      return res.status(404).json({ message: 'Movimentação não encontrada' });
    }
    
    // Formatar dados para incluir data de solicitação formatada
    const data = movimentacao.toJSON();
    data.data_solicitacao = new Date(data.data_movimentacao).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    
    console.log('📋 MovimentacaoController: Detalhes da movimentação:', JSON.stringify(data, null, 2));
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
}

async function cancel(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  
  const transaction = await Movimentacao.sequelize.transaction();
  
  try {
    const { motivo_cancelamento } = req.body;
    
    const movimentacao = await Movimentacao.findByPk(req.params.id, {
      include: [{ model: MovimentacaoItem, as: 'itens' }],
      transaction
    });
    
    if (!movimentacao) {
      return res.status(404).json({ message: 'Movimentação não encontrada' });
    }
    
    if (movimentacao.status === 'CANCELADA') {
      return res.status(400).json({ message: 'Movimentação já está cancelada' });
    }
    
    // Reverter as quantidades dos itens
    for (const item of movimentacao.itens) {
      const itemEstoque = await Item.findByPk(item.item_id, { transaction });
      if (itemEstoque) {
        if (movimentacao.tipo === 'ENTRADA') {
          // Se era entrada, subtrair a quantidade
          await itemEstoque.update({ 
            quantidade_atual: itemEstoque.quantidade_atual - item.quantidade 
          }, { transaction });
        } else if (movimentacao.tipo === 'SAIDA') {
          // Se era saída, adicionar a quantidade de volta
          await itemEstoque.update({ 
            quantidade_atual: itemEstoque.quantidade_atual + item.quantidade 
          }, { transaction });
        }
      }
    }
    
    // Cancelar a movimentação
    await movimentacao.update({
      status: 'CANCELADA',
      motivo_cancelamento,
      data_cancelamento: new Date()
    }, { transaction });
    
    await transaction.commit();
    
    res.json({ message: 'Movimentação cancelada com sucesso' });
  } catch (err) {
    await transaction.rollback();
    res.status(400).json({ message: err.message });
  }
}

const cancelValidators = [
  body('motivo_cancelamento').notEmpty().withMessage('Motivo do cancelamento é obrigatório')
];

async function gerarRecibo(req, res) {
  try {
    console.log('📄 Gerando recibo para movimentação:', req.params.id);
    console.log('📄 Headers da requisição:', req.headers);
    
    // Buscar dados completos da movimentação
    const movimentacao = await Movimentacao.findByPk(req.params.id, {
      include: [
        { model: User, as: 'usuario', attributes: ['id', 'nome', 'email'] },
        { 
          model: MovimentacaoItem, 
          as: 'itens',
          include: [
            { model: Item, as: 'item', attributes: ['id', 'nome', 'tipo_item'] },
            { model: Department, as: 'departamento', attributes: ['id', 'nome'] },
            { model: Supplier, as: 'fornecedor', attributes: ['id', 'nome'] }
          ]
        }
      ]
    });
    
    if (!movimentacao) {
      return res.status(404).json({ message: 'Movimentação não encontrada' });
    }
    
    console.log('📄 Dados da movimentação encontrados:', {
      codigo: movimentacao.codigo,
      tipo: movimentacao.tipo,
      status: movimentacao.status,
      itens: movimentacao.itens?.length || 0
    });
    
    // Gerar HTML com dados reais
    const dataMovimentacao = new Date(movimentacao.data_movimentacao).toLocaleString('pt-BR');
    const tipoMovimentacao = movimentacao.tipo === 'ENTRADA' ? 'ENTRADA' : 'SAÍDA';
    const statusMovimentacao = movimentacao.status === 'ATIVA' ? 'ATIVA' : 'CANCELADA';
    
    // Gerar tabela de itens
    let itensHTML = '';
    if (movimentacao.itens && movimentacao.itens.length > 0) {
      itensHTML = `
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <thead>
            <tr style="background-color: #f5f5f5;">
              <th style="border: 1px solid #ddd; padding: 8px; text-align: left; width: 40%;">Item</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: center; width: 15%;">Quantidade</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: center; width: 15%;">Unidade</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: center; width: 15%;">Valor Unitário</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: center; width: 15%;">Valor Total</th>
            </tr>
          </thead>
          <tbody>
      `;
      
      movimentacao.itens.forEach((item, index) => {
        const valorUnitario = item.valor_unitario ? parseFloat(item.valor_unitario).toFixed(2).replace('.', ',') : '0,00';
        const valorTotal = item.valor_total ? parseFloat(item.valor_total).toFixed(2).replace('.', ',') : '0,00';
        
        // Concatenar tamanho com nome do item se for tipo UNIFORMES
        let nomeItem = item.item?.nome || 'Item não encontrado';
        if (item.item?.tipo_item === 'UNIFORMES' && item.tamanho) {
          nomeItem = `${nomeItem} -- ${item.tamanho}`;
        }
        
        itensHTML += `
          <tr style="background-color: ${index % 2 === 0 ? '#fff' : '#f9f9f9'};">
            <td style="border: 1px solid #ddd; padding: 8px;">${nomeItem}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">${item.quantidade}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">${item.unidade}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">R$ ${valorUnitario}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">R$ ${valorTotal}</td>
          </tr>
        `;
      });
      
      itensHTML += `
          </tbody>
        </table>
      `;
    } else {
      itensHTML = '<p style="color: #666; font-style: italic;">Nenhum item encontrado nesta movimentação.</p>';
    }
    
    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Recibo de Movimentação - ${movimentacao.codigo}</title>
    <style>
        body { 
            font-family: Arial, sans-serif; 
            padding: 20px; 
            margin: 0;
            background-color: #fff;
        }
        .header { 
            text-align: center; 
            border-bottom: 3px solid #2c3e50; 
            margin-bottom: 30px; 
            padding-bottom: 20px;
        }
        .header h1 { 
            color: #2c3e50; 
            margin: 0; 
            font-size: 28px;
        }
        .header h2 { 
            color: #7f8c8d; 
            margin: 5px 0 0 0; 
            font-size: 16px;
            font-weight: normal;
        }
        .info-section {
            margin-bottom: 25px;
        }
        .info-row { 
            display: flex; 
            justify-content: space-between; 
            margin: 8px 0; 
            padding: 8px 0;
            border-bottom: 1px solid #ecf0f1;
        }
        .info-row:last-child {
            border-bottom: none;
        }
        .info-label { 
            font-weight: bold; 
            color: #2c3e50;
            min-width: 150px;
        }
        .info-value { 
            color: #34495e;
            text-align: right;
        }
        .section-title {
            font-size: 18px;
            font-weight: bold;
            color: #2c3e50;
            margin: 25px 0 15px 0;
            padding-bottom: 5px;
            border-bottom: 2px solid #3498db;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 15px 0;
        }
        th, td {
            border: 1px solid #bdc3c7;
            padding: 10px;
            text-align: left;
        }
        th {
            background-color: #34495e;
            color: white;
            font-weight: bold;
        }
        tr:nth-child(even) {
            background-color: #f8f9fa;
        }
        .footer {
            margin-top: 40px;
            text-align: center;
            font-size: 10px;
            color: #7f8c8d;
            border-top: 1px solid #ecf0f1;
            padding-top: 15px;
        }
        .status-badge {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: bold;
            text-transform: uppercase;
        }
        .status-ativa {
            background-color: #d4edda;
            color: #155724;
        }
        .status-cancelada {
            background-color: #f8d7da;
            color: #721c24;
        }
        .tipo-entrada {
            color: #28a745;
            font-weight: bold;
        }
        .tipo-saida {
            color: #dc3545;
            font-weight: bold;
        }
        
        /* Layout em linha única */
        .info-row-single {
            display: flex;
            justify-content: space-between;
            margin: 15px 0;
            padding: 20px;
            background-color: #f8f9fa;
            border-radius: 8px;
            border: 1px solid #e9ecef;
            align-items: center;
        }
        
        .info-item {
            flex: 1;
            text-align: center;
            padding: 0 15px;
            display: flex;
            flex-direction: column;
            align-items: center;
        }
        
        .info-item .info-label {
            display: block;
            font-weight: bold;
            color: #2c3e50;
            margin-bottom: 8px;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        
        .info-item .info-value {
            display: block;
            color: #34495e;
            font-size: 14px;
            font-weight: 500;
            text-align: center;
        }
        
        /* Estilos para valores monetários */
        .info-item .info-value[data-currency] {
            color: #27ae60;
            font-weight: bold;
            font-size: 15px;
        }
        
        .info-item .info-value[data-na] {
            color: #95a5a6;
            font-style: italic;
        }
        
        /* Seção de assinaturas */
        .signature-section {
            margin-top: 40px;
            padding-top: 30px;
            border-top: 2px solid #e9ecef;
        }
        
        .signature-row {
            display: flex;
            justify-content: space-between;
            margin: 20px 0;
        }
        
        .signature-field {
            flex: 1;
            text-align: center;
            margin: 0 20px;
        }
        
        .signature-line {
            width: 200px;
            height: 1px;
            background-color: #333;
            margin: 0 auto 10px auto;
        }
        
        .signature-label {
            font-size: 12px;
            color: #666;
            margin: 5px 0;
            font-weight: 500;
        }
        
        .signature-name {
            font-size: 14px;
            color: #333;
            margin: 5px 0;
            font-weight: bold;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>📦 SISTEMA DE ESTOQUE</h1>
        <h2>Recibo de Movimentação</h2>
    </div>
    
    <div class="info-section">
        <div class="info-row">
            <span class="info-label">Código da Movimentação:</span>
            <span class="info-value"><strong>${movimentacao.codigo}</strong></span>
        </div>
        
        <!-- Informações em linha única -->
        <div class="info-row-single">
            <div class="info-item">
                <span class="info-label">Data/Hora:</span>
                <span class="info-value">${dataMovimentacao}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Tipo:</span>
                <span class="info-value ${movimentacao.tipo === 'ENTRADA' ? 'tipo-entrada' : 'tipo-saida'}">${tipoMovimentacao}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Status:</span>
                <span class="info-value">
                    <span class="status-badge ${movimentacao.status === 'ATIVA' ? 'status-ativa' : 'status-cancelada'}">
                        ${statusMovimentacao}
                    </span>
                </span>
            </div>
        </div>
        
        <!-- Segunda linha de informações -->
        <div class="info-row-single">
            <div class="info-item">
                <span class="info-label">Usuário Responsável:</span>
                <span class="info-value">${movimentacao.usuario?.nome || 'Não informado'}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Usuário Solicitante:</span>
                <span class="info-value">${movimentacao.usuario_solicitante || 'Não informado'}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Departamento:</span>
                <span class="info-value">${movimentacao.itens?.[0]?.departamento?.nome || 'Não informado'}</span>
            </div>
        </div>

        <!-- Terceira linha de informações -->
        <div class="info-row-single">
            <div class="info-item">
                <span class="info-label">Fornecedor:</span>
                <span class="info-value">${movimentacao.itens?.[0]?.fornecedor?.nome || 'Não informado'}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Observações:</span>
                <span class="info-value">${movimentacao.observacoes || 'Nenhuma observação'}</span>
            </div>
        </div>

        ${movimentacao.tipo === 'ENTRADA' ? `
        <!-- Campos específicos para ENTRADA -->
        <div class="info-row-single">
            <div class="info-item">
                <span class="info-label">Nº do Pedido:</span>
                <span class="info-value" ${!movimentacao.numero_pedido ? 'data-na' : ''}>${movimentacao.numero_pedido || 'N/A'}</span>
            </div>
            <div class="info-item">
                <span class="info-label">NF:</span>
                <span class="info-value" ${!movimentacao.numero_nf ? 'data-na' : ''}>${movimentacao.numero_nf || 'N/A'}</span>
            </div>
        </div>
        ` : ''}
        
        ${movimentacao.motivo_cancelamento ? `
        <div class="info-row">
            <span class="info-label">Motivo do Cancelamento:</span>
            <span class="info-value" style="color: #dc3545;">${movimentacao.motivo_cancelamento}</span>
        </div>
        ` : ''}
    </div>
    
    <div class="section-title">📋 Itens da Movimentação</div>
    ${itensHTML}
    
    <div class="signature-section">
        ${movimentacao.tipo === 'ENTRADA' ? `
        <!-- Assinatura única para movimentação de ENTRADA -->
        <div class="signature-row">
            <div class="signature-field" style="flex: 1; max-width: 400px; margin: 0 auto;">
                <div class="signature-line"></div>
                <p class="signature-label">Usuário Responsável pelo Sistema</p>
                <p class="signature-name">${movimentacao.usuario?.nome || 'Não informado'}</p>
            </div>
        </div>
        ` : `
        <!-- Assinaturas duplas para movimentação de SAÍDA -->
        <div class="signature-row">
            <div class="signature-field">
                <div class="signature-line"></div>
                <p class="signature-label">Usuário Responsável pelo Sistema</p>
                <p class="signature-name">${movimentacao.usuario?.nome || 'Não informado'}</p>
            </div>
            <div class="signature-field">
                <div class="signature-line"></div>
                <p class="signature-label">Usuário Solicitante</p>
                <p class="signature-name">${movimentacao.usuario_solicitante || 'Não informado'}</p>
            </div>
        </div>
        `}
    </div>
    
    <div class="footer">
        <p><strong>Documento gerado automaticamente pelo Sistema de Estoque</strong></p>
        <p>Gerado em: ${new Date().toLocaleString('pt-BR')}</p>
        <p style="color: #e74c3c; font-weight: bold;">*** ESTE DOCUMENTO NÃO POSSUI VALOR FISCAL ***</p>
    </div>
</body>
</html>
    `;
    
    console.log('🚀 Iniciando Puppeteer...');
    
    const browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--single-process',
        '--disable-gpu'
      ]
    });
    
    console.log('✅ Browser iniciado');
    
    const page = await browser.newPage();
    console.log('✅ Página criada');
    
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    console.log('✅ Conteúdo HTML carregado');
    
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '20px',
        right: '20px',
        bottom: '20px',
        left: '20px'
      }
    });
    
    console.log('✅ PDF gerado, tamanho:', pdfBuffer.length);
    
    await browser.close();
    console.log('✅ Browser fechado');
    
    // Configurar headers para download do PDF
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="recibo-${movimentacao.codigo}.pdf"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    res.setHeader('Cache-Control', 'no-cache');
    
    // Enviar o PDF
    console.log('📤 Enviando PDF para o cliente');
    console.log('📤 Tamanho do buffer:', pdfBuffer.length);
    console.log('📤 Primeiros 10 bytes do buffer:', Array.from(pdfBuffer.slice(0, 10)));
    res.end(pdfBuffer);
    
  } catch (err) {
    console.error('❌ Erro ao gerar recibo:', err);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
}

module.exports = { 
  create, 
  createValidators, 
  list, 
  getById, 
  cancel, 
  cancelValidators,
  gerarRecibo
};
