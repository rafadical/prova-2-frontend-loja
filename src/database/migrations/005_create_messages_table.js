// Mensagens do chat de cada loja. Quem grava é o SaveMessageJob (fila save-message), nunca o websocket
export async function up(db) {
    await db.query(`
        CREATE TABLE messages (
            id SERIAL PRIMARY KEY,
            id_store INTEGER NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
            id_user INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            text TEXT NOT NULL,
            created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
    `)
}

export async function down(db) {
    await db.query('DROP TABLE messages')
}
