-- Execute este arquivo se o usuário admin já existia com senha errada.
-- Ele atualiza o hash para o valor correto de "rotary123".

UPDATE usuarios 
SET senha_hash = '448b80237d5fee3a5c324fc14a934605ba7f30af670e4b09b6258f8f2566c298'
WHERE email = 'admin@rotary.com';

-- Confirmar:
SELECT id, nome, email, cargo FROM usuarios WHERE email = 'admin@rotary.com';
