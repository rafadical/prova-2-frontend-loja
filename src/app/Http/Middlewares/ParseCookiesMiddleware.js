/** Lê o cabeçalho Cookie e monta request.cookies (o AuthMiddleware lê o auth_token daqui) */
export default function ParseCookiesMiddleware(request, response, next) {
    request.cookies = {}

    for (const part of String(request.headers.cookie ?? '').split(';')) {
        const index = part.indexOf('=')
        if (index < 1) {
            continue
        }
        request.cookies[part.slice(0, index).trim()] = decodeURIComponent(part.slice(index + 1).trim())
    }

    return next()
}
