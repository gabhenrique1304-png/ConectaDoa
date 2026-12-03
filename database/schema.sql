CREATE DATABASE IF NOT EXISTS conectadoa
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE conectadoa;

CREATE TABLE IF NOT EXISTS usuario (
  id_usuario INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  senha_hash CHAR(60) NOT NULL,
  perfil ENUM('admin', 'doador') NOT NULL DEFAULT 'doador',
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS doador (
  id_doador INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NOT NULL UNIQUE,
  telefone VARCHAR(30) DEFAULT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_doador_usuario FOREIGN KEY (id_usuario)
    REFERENCES usuario(id_usuario) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS item (
  id_item INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL UNIQUE,
  unidade VARCHAR(30) NOT NULL DEFAULT 'unidade',
  ativo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS doacao (
  id_doacao INT AUTO_INCREMENT PRIMARY KEY,
  id_doador INT NOT NULL,
  descricao VARCHAR(255) DEFAULT NULL,
  data_doacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status ENUM('recebida', 'em_analise', 'entregue') NOT NULL DEFAULT 'recebida',
  CONSTRAINT fk_doacao_doador FOREIGN KEY (id_doador)
    REFERENCES doador(id_doador)
);

CREATE TABLE IF NOT EXISTS doacao_item (
  id_doacao_item INT AUTO_INCREMENT PRIMARY KEY,
  id_doacao INT NOT NULL,
  id_item INT NOT NULL,
  quantidade DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_di_doacao FOREIGN KEY (id_doacao)
    REFERENCES doacao(id_doacao) ON DELETE CASCADE,
  CONSTRAINT fk_di_item FOREIGN KEY (id_item)
    REFERENCES item(id_item)
);
