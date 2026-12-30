const dbName = process.env.MONGO_INITDB_DATABASE;
db = db.getSiblingDB(dbName);
db.createUser({
  user: process.env.MONGO_APP_USER,
  pwd: process.env.MONGO_APP_PASSWORD,
  roles: [{ role: 'readWrite', db: dbName }]
});
db.todos.insertMany([
  { titre: 'Installer Docker', fait: true, creeLe: new Date() },
  { titre: 'Écrire un compose.yaml', fait: false, creeLe: new Date() }
]);