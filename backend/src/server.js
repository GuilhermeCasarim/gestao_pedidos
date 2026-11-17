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
    if (!description || !value || !clientId) return res.status(400).json({ message: 'Erro ao receber dados' })
    const order = await prisma.order.create({
      data: { description, value: Number(value), clientId: Number(clientId) },
      include: { client: true }
    })
    return res.status(201).json(order)
  } catch (error) {
    console.log('Erro ao criar pedidos', error)
    res.status(500).json({ message: 'Erro ao criar pedido' })
  }
})

app.patch("/orders/:id", async (req, res) => {
  try {
    const id = req.params.id
    const { description, value, clientId, status } = req.body
    const order = await prisma.order.update({
      where: { id: Number(id) },
      data: { description, status, value: value != undefined ? Number(value) : undefined, clientId: clientId != undefined ? Number(clientId) : undefined },
      include: { client: true }
    })
    return res.status(200).json(order)
  } catch (error) {
    console.log('Erro ao editar pedidos', error)
    res.status(500).json({ message: 'Erro ao editar pedido' })
  }
})

app.delete("/orders/:id", async (req, res) => {
  try {
    const id = req.params.id
    const order = await prisma.order.delete({
      where: { id: Number(id) },
    })
    return res.status(204).send()
  } catch (error) {
    console.log('Erro ao deletar pedidos', error)
    res.status(500).json({ message: 'Erro ao excluir pedido' })
  }
})