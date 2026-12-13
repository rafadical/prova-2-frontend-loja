import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import UserModel from '../Models/UserModel.js'
import { HttpError } from '../../utils/httpError.js'

const TOKEN_SECONDS = 60 * 60 * 24
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate({ name, email, password }, isPasswordRequired) {
    const errors = []
    const cleanName = String(name ?? '').trim()
    const cleanEmail = String(email ?? '').trim().toLowerCase()

    if (cleanName.length < 2) {
        errors.push('nome com pelo menos 2 letras')
    }
    if (!EMAIL.test(cleanEmail)) {
        errors.push('e-mail válido')
    }
    if ((isPasswordRequired || password) && String(password ?? '').length < 6) {
        errors.push('senha com pelo menos 6 caracteres')
    }
    if (errors.length > 0) {
        throw new HttpError(400, `Informe: ${errors.join(', ')}`)
    }

    return { name: cleanName, email: cleanEmail }
}

async function ensureEmailIsFree(email, ignoreId = 0) {
    const other = await UserModel.findOne({ where: { email } })
    if (other && other.id !== ignoreId) {
        throw new HttpError(409, 'Este e-mail já está cadastrado')
    }
}

/** Cadastro público: a senha é gravada só com hash bcrypt */
async function create(body) {
    const data = validate(body, true)
    await ensureEmailIsFree(data.email)

    const user = await UserModel.create({ ...data, password: await bcrypt.hash(body.password, 10) })
    return findById(user.id)
}

async function findById(id) {
    const user = await UserModel.findByPk(id)
    if (!user) {
        throw new HttpError(404, 'Usuário não encontrado')
    }
    return user.toJSON()
}

/** PUT /me: o id vem do token, nunca do cliente */
async function update(id, body) {
    const data = validate(body, false)
    await ensureEmailIsFree(data.email, id)

    const password = body.password ? { password: await bcrypt.hash(body.password, 10) } : {}
    await UserModel.update({ ...data, ...password }, { where: { id } })
    return findById(id)
}

/** Login: confere a senha com bcrypt.compare e devolve o JWT com expiração */
async function authenticate(email, password) {
    if (!email || !password) {
        throw new HttpError(400, 'Informe e-mail e senha')
    }

    const user = await UserModel.scope('withPassword').findOne({ where: { email: String(email).trim().toLowerCase() } })
    const isValid = user ? await bcrypt.compare(String(password), user.password) : false

    if (!isValid) {
        throw new HttpError(401, 'E-mail ou senha inválidos')
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: TOKEN_SECONDS })
    return { token, expiresIn: TOKEN_SECONDS }
}

/** Valida o JWT (o mesmo do cookie) e devolve o id: usado pelo AuthMiddleware e pelo handshake do websocket */
function verifyToken(token) {
    if (!token) {
        throw new HttpError(401, 'Token ausente')
    }
    try {
        return jwt.verify(token, process.env.JWT_SECRET).id
    } catch (error) {
        const message = error.name === 'TokenExpiredError' ? 'Token expirado' : 'Token inválido'
        throw new HttpError(401, message)
    }
}

export default { create, findById, update, authenticate, verifyToken }
