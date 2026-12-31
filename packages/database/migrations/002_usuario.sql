-- A entrada passou a ser por nome de usuário, sem e-mail
ALTER TABLE users RENAME COLUMN email TO username;
