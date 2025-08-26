// --- 1. Importaciones y Configuración Inicial ---
const express = require('express');
const admin = require('firebase-admin');

// Carga la clave de tu cuenta de servicio de Firebase
const serviceAccount = require('./serviceAccountKey.json');

// Inicializa el SDK de Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

// Obtiene una referencia a tu base de datos Firestore
const db = admin.firestore();
const actionsCollection = db.collection('drawing-actions');

const app = express();
const PORT = process.env.PORT || 3000;

// --- 2. Middlewares ---
// Sirve los archivos estáticos de la carpeta 'public'
app.use(express.static('public'));
// Permite al servidor entender JSON enviado en las peticiones POST
app.use(express.json());


// --- 3. Rutas de la API ---

// GET /api/actions: Devuelve todo el historial de dibujo.
app.get('/api/actions', async (req, res) => {
  try {
    const snapshot = await actionsCollection.orderBy('timestamp').get();
    const history = snapshot.docs.map(doc => doc.data());
    res.json(history);
  } catch (error) {
    console.error("Error al obtener el historial:", error);
    res.status(500).send("Error al obtener el historial");
  }
});

// POST /api/actions: Guarda una nueva acción de dibujo.
app.post('/api/actions', async (req, res) => {
  try {
    const newAction = req.body;
    if (!newAction.type) {
        return res.status(400).send("La acción no es válida.");
    }

    const actionWithTimestamp = {
      ...newAction,
      timestamp: admin.firestore.FieldValue.serverTimestamp()
    };

    await actionsCollection.add(actionWithTimestamp);
    res.status(201).send({ success: true });
  } catch (error) {
    console.error("Error al guardar la acción:", error);
    res.status(500).send("Error al guardar la acción");
  }
});


// --- 4. Iniciar el Servidor ---
app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
