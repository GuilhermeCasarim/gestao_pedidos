import express from "express";
import cors from "cors";
import { prisma } from './lib/prisma.js'

const app = express();

app.use(cors());
app.use(express.json());

const port = 3000
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

app.get("/clients", async (req, res) => {
  try {
    const clientes = await prisma.client.findMany({
      orderBy: { name: 'asc' }
    })
    return res.json(clientes)
  } catch (error) {
    console.log('Erro ao buscar clientes', error)
    res.status(500).json({ message: 'Erro ao buscar clientes' })
  }
})

app.post("/clients", async (req, res) => {
  try {
    const { name, phone } = req.body
    if (!name || !phone) return res.status(400).json({ message: 'Erro ao receber nome e telefone' })
    const client = await prisma.client.create({
      data: { name, phone }
    })
    return res.status(201).json(client)
  } catch (error) {
    console.log('Erro ao criar clientes', error)
    res.status(500).json({ message: 'Erro ao criar clientes' })
  }
})

app.get("/orders", async (req, res) => {
  console.log('1. Recebeu a requisição em /orders')
  try {
    const getOrders = await prisma.order.findMany({
      include: {
        client: true,
      }
    })
    return res.json(getOrders)
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao buscar pedidos', details: `${error}` })
  }
});

app.post("/orders", async (req, res) => {
  try {
    const { description, value, clientId } = req.body
    if (description || value || clientId) return res.status(400).json({ message: 'Erro ao receber dados' })
    const order = await prisma.order.create({
      data: { description, value: Number(value), clientId: Number(clientId) },
      include: { client: true }
    })
    return res.status(201).json(order)
  } catch (error) {
    console.log('Erro ao criar clientes', error)
    res.status(500).json({ message: 'Erro ao criar pedido' })
  }
})