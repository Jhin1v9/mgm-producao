
const { Client } = require('pg');

const client = new Client({
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: '',
  database: 'postgres'
});

client.connect()
  .then(() => {
    return client.query('CREATE DATABASE tasukete;');
  })
  .then(() => {
    console.log('Banco tasukete criado!');
    return client.end();
  })
  .catch(err => {
    if (err.message.includes('already exists')) {
      console.log('Banco já existe.');
    } else {
      console.error('Erro:', err.message);
    }
    client.end();
  });
