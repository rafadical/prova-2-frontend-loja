import { Router } from 'express'
import express from 'express'
import fileUpload from 'express-fileupload'
import MetricsMiddleware from '../app/Http/Middlewares/MetricsMiddleware.js'
import ParseCookiesMiddleware from '../app/Http/Middlewares/ParseCookiesMiddleware.js'
import AuthMiddleware from '../app/Http/Middlewares/AuthMiddleware.js'
import ErrorMiddleware from '../app/Http/Middlewares/ErrorMiddleware.js'
import MetricsController from '../app/Http/Controllers/MetricsController.js'
import NotFoundController from '../app/Http/Controllers/NotFoundController.js'
import LoginController from '../app/Http/Controllers/Auth/LoginController.js'
import RegisterController from '../app/Http/Controllers/Auth/RegisterController.js'
import GetMeController from '../app/Http/Controllers/Auth/GetMeController.js'
import UpdateMeController from '../app/Http/Controllers/Auth/UpdateMeController.js'
import ListProductsController from '../app/Http/Controllers/Products/ListProductsController.js'
import GetProductImageController from '../app/Http/Controllers/Products/GetProductImageController.js'
import ListMyProductsController from '../app/Http/Controllers/MyProducts/ListMyProductsController.js'
import CreateMyProductController from '../app/Http/Controllers/MyProducts/CreateMyProductController.js'
import UpdateMyProductController from '../app/Http/Controllers/MyProducts/UpdateMyProductController.js'
import DeleteMyProductController from '../app/Http/Controllers/MyProducts/DeleteMyProductController.js'
import UploadMyProductImageController from '../app/Http/Controllers/MyProducts/UploadMyProductImageController.js'
import ListStoresController from '../app/Http/Controllers/Stores/ListStoresController.js'
import GetStoreController from '../app/Http/Controllers/Stores/GetStoreController.js'
import CreateStoreController from '../app/Http/Controllers/Stores/CreateStoreController.js'
import UpdateStoreController from '../app/Http/Controllers/Stores/UpdateStoreController.js'
import DeleteStoreController from '../app/Http/Controllers/Stores/DeleteStoreController.js'
import ListStoreMessagesController from '../app/Http/Controllers/Stores/ListStoreMessagesController.js'
import ListMyStoresController from '../app/Http/Controllers/MyStores/ListMyStoresController.js'
import FollowStoresController from '../app/Http/Controllers/MyStores/FollowStoresController.js'
import UnfollowStoreController from '../app/Http/Controllers/MyStores/UnfollowStoreController.js'
import SearchProductsController from '../app/Http/Controllers/Search/SearchProductsController.js'

const router = Router()

/** Mede toda requisição (método, rota e status) para o Prometheus */
router.use(MetricsMiddleware)

/** Fora do /api: o Nginx só repassa /api/, então só o Prometheus (data-network) alcança */
router.get('/metrics', MetricsController)

const api = Router()

api.use(ParseCookiesMiddleware)
api.use(express.json())
api.use(express.urlencoded({ extended: true }))
api.use(fileUpload({ limits: { fileSize: 6 * 1024 * 1024 } }))

/** Públicas: login e cadastro */
api.post('/login', LoginController)
api.post('/users', RegisterController)

/** Daqui para baixo, tudo exige o cookie auth_token */
api.use(AuthMiddleware)

/** API Contextual: o usuário vem do token */
api.get('/me', GetMeController)
api.put('/me', UpdateMeController)

api.get('/me/products', ListMyProductsController)
api.post('/me/products', CreateMyProductController)
api.put('/me/products/:id', UpdateMyProductController)
api.delete('/me/products/:id', DeleteMyProductController)
api.post('/me/products/:id/image', UploadMyProductImageController)

api.get('/me/stores', ListMyStoresController)
api.post('/me/stores', FollowStoresController)
api.delete('/me/stores/:id', UnfollowStoreController)

/** Vitrine e imagem */
api.get('/products', ListProductsController)
api.get('/products/:id/image', GetProductImageController)

/** Lojas (terceira entidade, CRUD completo) */
api.get('/stores', ListStoresController)
api.get('/stores/:id', GetStoreController)
api.post('/stores', CreateStoreController)
api.put('/stores/:id', UpdateStoreController)
api.delete('/stores/:id', DeleteStoreController)
api.get('/stores/:id/messages', ListStoreMessagesController)

/** Busca no Elasticsearch */
api.get('/search/products', SearchProductsController)

router.use('/api', api)
router.use(NotFoundController)
router.use(ErrorMiddleware)

export default router
