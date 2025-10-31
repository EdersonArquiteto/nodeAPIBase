-- Adicionar campos departamento_id e fornecedor_id à tabela movimentacoes

ALTER TABLE movimentacoes 
ADD COLUMN departamento_id INT UNSIGNED NULL,
ADD COLUMN fornecedor_id INT UNSIGNED NULL,
ADD FOREIGN KEY (departamento_id) REFERENCES departments(id) ON DELETE SET NULL,
ADD FOREIGN KEY (fornecedor_id) REFERENCES suppliers(id) ON DELETE SET NULL,
ADD INDEX idx_departamento_id (departamento_id),
ADD INDEX idx_fornecedor_id (fornecedor_id);
