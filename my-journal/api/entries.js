import jwt from 'jsonwebtoken';

// Temporary storage (entries stay until server restarts)
let entries = [];

// Simple encryption simulation
function simpleEncrypt(text) {
  return Buffer.from(text).toString('base64');
}

function simpleDecrypt(encrypted) {
  return Buffer.from(encrypted, 'base64').toString('utf8');
}

export default async function handler(req, res) {
  // Check authentication
  const token = req.cookies.auth_token;
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  switch (req.method) {
    case 'GET':
      // Return all entries
      const decryptedEntries = entries.map(entry => ({
        ...entry,
        content: simpleDecrypt(entry.encryptedContent)
      }));
      res.status(200).json({ entries: decryptedEntries });
      break;

    case 'POST':
      // Create new entry
      const { content } = req.body;
      const encryptedContent = simpleEncrypt(content);
      
      const newEntry = {
        id: Date.now().toString(),
        encryptedContent,
        createdAt: new Date().toISOString(),
        wordCount: content.trim().split(/\s+/).length
      };
      
      entries.unshift(newEntry);
      res.status(201).json({ success: true, entry: newEntry });
      break;

    case 'DELETE':
      // Delete entry
      const { id } = req.body;
      entries = entries.filter(entry => entry.id !== id);
      res.status(200).json({ success: true });
      break;

    default:
      res.status(405).json({ error: 'Method not allowed' });
  }
}