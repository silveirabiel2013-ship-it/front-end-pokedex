import axios from 'axios';

const api = axios.create({
  baseURL: 'https://pok-dex-vuf4.onrender.com/api/pokemon', // Confirme se a porta do seu backend é 5000
});

export const buscarPokemons = async (limit = 20, offset = 0) => {
  const response = await api.get(`/pokemon?limit=${limit}&offset=${offset}`);
  return response.data;
};

export default api;