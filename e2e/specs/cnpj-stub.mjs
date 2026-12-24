// Stands in for the company register in the browser tests only: made-up companies, one for each answer.
import {createServer} from 'node:http';

const company = (over = {}) => ({razao_social: 'DOCES DA ANA LTDA', nome_fantasia: 'Doces da Ana', descricao_situacao_cadastral: 'ATIVA',
  data_situacao_cadastral: '2020-01-10', data_inicio_atividade: '2020-01-10', natureza_juridica: 'Sociedade Empresária Limitada',
  cnae_fiscal: 1091102, cnae_fiscal_descricao: 'Padaria e confeitaria', municipio: 'CAMPO GRANDE', uf: 'MS', cnaes_secundarios: [], ...over});
const recent = new Date(Date.now() - 10 * 86_400_000).toISOString().slice(0, 10);
const companies = {
  '11222333000181': company(),
  '11222333000262': company({razao_social: 'FECHADA LTDA', nome_fantasia: '', descricao_situacao_cadastral: 'BAIXADA'}),
  '45448325000170': company({razao_social: 'BOLOS E SISTEMAS LTDA', nome_fantasia: '', data_inicio_atividade: recent, data_situacao_cadastral: recent,
    cnae_fiscal: 6201501, cnae_fiscal_descricao: 'Desenvolvimento de programas de computador sob encomenda'}),
};
createServer((req, res) => {
  const cnpj = req.url.split('/').pop();
  if (cnpj === '12345678000195') return; // never answers
  const found = companies[cnpj];
  res.writeHead(found ? 200 : 404, {'Content-Type': 'application/json'});
  res.end(JSON.stringify(found || {message: 'not found'}));
}).listen(8098, '127.0.0.1');
