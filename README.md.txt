# 🕵️ SHADOW ARCHIVE DEPLOYMENT GUIDE

## 🚀 FLY.IO DEPLOYMENT

1. **Create GitHub Repository**
   - Upload all files to GitHub

2. **Install Fly.io CLI**
   ```bash
   curl -L https://fly.io/install.sh | sh
   ```

3. **Login to Fly.io**
   ```bash
   flyctl auth login
   ```

4. **Create App**
   ```bash
   flyctl launch --name shadow-archive
   ```
   - Choose your region
   - Don't deploy yet (type 'n')

5. **Create Persistent Volume**
   ```bash
   flyctl volumes create vault_data --size 1 --region YOUR_REGION
   ```

6. **Deploy Application**
   ```bash
   flyctl deploy
   ```

7. **Open Your Vault**
   ```bash
   flyctl open
   ```

## 🔐 FIRST ACCESS
- **URL**: https://your-app-name.fly.dev
- **Initial Password**: `shadow123`
- **Immediately change password** using Key Rotation Protocol

## 🔧 MAINTENANCE
| Command | Purpose |
|---------|---------|
| `flyctl logs` | View server logs |
| `flyctl deploy` | Update deployment |
| `flyctl open` | Open your vault |
| `flyctl apps destroy` | Delete permanently |