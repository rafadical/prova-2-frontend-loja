import express from 'express'
import chalk from 'chalk'
import router from './routes/router.js'
import app from './bootstrap/app.js'

/** Inicializador: .env e relacionamentos */
app()

const web = express()

/** O Nginx manda o IP real em X-Forwarded-For */
web.set('trust proxy', true)

/** Controllers: o entrypoint não conhece nenhum, só o roteador */
web.use('/', router)

const port = process.env.NODE_WEB_PORT || 3000

web.listen(port, () => {
    console.log(chalk.green(`Servidor node web rodando na porta ${port}`))
})
