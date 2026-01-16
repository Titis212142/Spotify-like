// Script de vérification de l'environnement
require('dotenv').config();

console.log('🔍 Vérification de la configuration...\n');

const required = [
  'YOUTUBE_API_KEY'
];

const optional = [
  'PORT',
  'CLIENT_URL'
];

let hasErrors = false;

// Vérifier les variables requises
console.log('Variables requises:');
required.forEach(key => {
  if (process.env[key]) {
    console.log(`  ✅ ${key}: Configuré`);
  } else {
    console.log(`  ❌ ${key}: MANQUANT`);
    hasErrors = true;
  }
});

console.log('\nVariables optionnelles:');
optional.forEach(key => {
  if (process.env[key]) {
    console.log(`  ✅ ${key}: ${process.env[key]}`);
  } else {
    console.log(`  ⚠️  ${key}: Utilisation de la valeur par défaut`);
  }
});

if (hasErrors) {
  console.log('\n❌ Configuration incomplète!');
  console.log('📖 Consultez ENV_SETUP.md pour configurer YOUTUBE_API_KEY.\n');
  process.exit(1);
} else {
  console.log('\n✅ Configuration OK!\n');
  process.exit(0);
}
