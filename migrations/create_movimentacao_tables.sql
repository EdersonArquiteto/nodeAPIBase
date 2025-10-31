-- Criação das tabelas para movimentação de estoque

-- Tabela de movimentações
CREATE TABLE IF NOT EXISTS movimentacoes (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(50) NOT NULL UNIQUE,
    tipo ENUM('ENTRADA', 'SAIDA') NOT NULL,
    status ENUM('ATIVA', 'CANCELADA') NOT NULL DEFAULT 'ATIVA',
    usuario_id INT UNSIGNED NOT NULL,
    usuario_solicitante VARCHAR(255) NULL,
    numero_pedido VARCHAR(100) NULL,
    numero_nf VARCHAR(100) NULL,
    motivo_cancelamento TEXT NULL,
    data_movimentacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_cancelamento DATETIME NULL,
    observacoes TEXT NULL,
    FOREIGN KEY (usuario_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_codigo (codigo),
    INDEX idx_tipo (tipo),
    INDEX idx_status (status),
    INDEX idx_data_movimentacao (data_movimentacao)
);

-- Tabela de itens da movimentação
CREATE TABLE IF NOT EXISTS movimentacao_itens (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    movimentacao_id INT UNSIGNED NOT NULL,
    item_id INT UNSIGNED NOT NULL,
    quantidade INT NOT NULL,
    valor_unitario DECIMAL(12,2) NULL,
    valor_total DECIMAL(12,2) NULL,
    unidade VARCHAR(50) NOT NULL,
    tipo_item VARCHAR(100) NOT NULL,
    departamento_id INT UNSIGNED NOT NULL,
    fornecedor_id INT UNSIGNED NULL,
    tamanho VARCHAR(50) NULL,
    FOREIGN KEY (movimentacao_id) REFERENCES movimentacoes(id) ON DELETE CASCADE,
    FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
    FOREIGN KEY (departamento_id) REFERENCES departments(id) ON DELETE CASCADE,
    FOREIGN KEY (fornecedor_id) REFERENCES suppliers(id) ON DELETE SET NULL,
    INDEX idx_movimentacao_id (movimentacao_id),
    INDEX idx_item_id (item_id),
    INDEX idx_departamento_id (departamento_id)
);

-- Inserir dados de exemplo para unidades de medida
INSERT IGNORE INTO unidades_medida (nome, descricao) VALUES
('UNIDADE', 'Unidade'),
('CAIXA', 'Caixa'),
('PACOTE', 'Pacote'),
('LITRO', 'Litro'),
('QUILOGRAMA', 'Quilograma'),
('GRAMA', 'Grama'),
('METRO', 'Metro'),
('CENTIMETRO', 'Centímetro'),
('PAR', 'Par'),
('CONJUNTO', 'Conjunto');

-- Inserir dados de exemplo para tamanhos de uniforme
INSERT IGNORE INTO tamanhos_uniforme (nome, descricao) VALUES
('PP', 'Extra Pequeno'),
('P', 'Pequeno'),
('M', 'Médio'),
('G', 'Grande'),
('GG', 'Extra Grande'),
('XG', 'Super Grande'),
('XXG', 'Extra Extra Grande'),
('XXXG', 'Triple Extra Grande');
