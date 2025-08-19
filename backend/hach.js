const bcrypt = require('bcrypt');

const password = 'adminpassword'; // mot de passe que tu veux
const saltRounds = 10;

bcrypt.hash(password, saltRounds, (err, hash) => {
  if (err) throw err;
  console.log('Hashed password:', hash);
});
