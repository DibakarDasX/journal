import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// SET YOUR PASSWORD HERE:
// 1. Go to: https://bcrypt-generator.com/
// 2. Enter your password (e.g., "MySecretJournal123!")
// 3. Click "Generate"
// 4. Copy the hash and paste it below:
const PASSWORD_HASH = '$2a$20$FBDax7vvY1zzE12PpKU3Vu5SfNiKf4AjLPoIjE1t0yiP7TSBPyLJa';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { password } = req.body;
    
    // Verify password
    const isValid = await bcrypt.compare(password, PASSWORD_HASH);
    
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid password' });
    }

    // Create token
    const token = jwt.sign(
      { user: 'journal_owner', timestamp: Date.now() },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    // Set cookie
    res.setHeader('Set-Cookie', `auth_token=${token}; HttpOnly; Secure; SameSite=Strict; Max-Age=${30 * 24 * 60 * 60}; Path=/`);

    res.status(200).json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
}