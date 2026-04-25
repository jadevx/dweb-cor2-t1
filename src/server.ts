import app from './app';

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.listen(PORT, () => {
  console.log(`Servidor RPG Battle API escuchando en el puerto ${PORT}`);
});
