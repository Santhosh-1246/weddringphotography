const path = require('path');
const fs = require('fs');
const { MongoClient } = require('mongodb');

// Read .env.local
const envPath = path.join(__dirname, '..', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
let uri = '';
for (const line of envContent.split('\n')) {
  if (line.startsWith('MONGODB_URI=')) {
    uri = line.replace('MONGODB_URI=', '').trim();
  }
}

if (!uri) {
  console.error('Error: MONGODB_URI not found in .env.local');
  process.exit(1);
}

function generateSlug(text) {
  return (text || 'album')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function migrate() {
  console.log('Connecting to MongoDB Atlas...');
  const client = new MongoClient(uri);

  try {
    await client.connect();
    const db = client.db('photography');
    const albumsCol = db.collection('albums');

    const albums = await albumsCol.find({}).toArray();
    console.log(`Found ${albums.length} albums in 'albums' collection.`);

    let updatedCount = 0;
    for (const album of albums) {
      if (!album.slug) {
        const slug = generateSlug(album.clientName);
        console.log(`[MIGRATE] Setting slug for "${album.clientName}" (${album._id}) -> "${slug}"`);
        await albumsCol.updateOne(
          { _id: album._id },
          { $set: { slug: slug } }
        );
        updatedCount++;
      } else {
        console.log(`[SKIP] Album "${album.clientName}" already has slug: "${album.slug}"`);
      }
    }

    console.log(`\nMigration completed! Updated ${updatedCount} albums.`);

    const result = await albumsCol.find({}, { projection: { clientName: 1, eventName: 1, slug: 1 } }).toArray();
    console.log('\nCurrent albums in database:');
    result.forEach((a, i) => {
      console.log(`  ${i + 1}. [${a._id}] "${a.clientName}" - slug: "${a.slug}" (${a.eventName})`);
    });

  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await client.close();
  }
}

migrate();

