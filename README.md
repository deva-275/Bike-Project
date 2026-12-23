# Prasad Two-Wheeler Consultancy — Shop Website

- **frontend/** — Angular 20 website
  - Public catalog for customers (`/`): only bikes in stock, with photo, title, description and asking price. No cost or profit is shown.
  - Admin area (`/admin`): bike records, photos, purchase/sale entries, date filters, and a business dashboard (profit or loss, best-selling models, monthly trend).
- **backend/** — ASP.NET Core (.NET 9) API with MongoDB.
  - Admin endpoints need the `X-Admin-Key` header. Public endpoints do not.

---

## 1. One-time setup

### 1a. Create a free MongoDB database (MongoDB Atlas)
1. Go to https://www.mongodb.com/cloud/atlas and sign up (free).
2. Create a **M0 Free** cluster.
3. **Database Access** → add a user with a password.
4. **Network Access** → add IP `0.0.0.0/0` (needed for free hosting).
5. **Connect** → *Drivers* → copy the connection string. It looks like:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxx.mongodb.net/?retryWrites=true&w=majority`

### 1b. Choose your admin key
Run this in PowerShell to generate a random key, and save it somewhere safe:
```powershell
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 40 | ForEach-Object { [char]$_ })
```

---

## 2. Run on your computer

**Backend** (in one terminal). Replace the values in angle brackets:
```powershell
cd backend
$env:AdminKey = "<your-admin-key>"
$env:Mongo__ConnectionString = "<your-atlas-connection-string>"
dotnet run --urls http://localhost:5080
```

**Frontend** (in a second terminal):
```powershell
cd frontend
npx ng serve
```

Open http://localhost:4200 for the public site. Open http://localhost:4200/admin/login and enter your admin key.

---

## 3. How to use the admin

| Page | What you do |
|---|---|
| **Dashboard** | Pick a period (All time / This month / Last 3 months / This year / custom). See PROFIT or LOSS, cash in and out, stock on hand, best-selling models, and monthly trend. |
| **Bikes** | Filter by purchase date or sale date, by status, or search by title, model or customer. Totals update for the filtered list. |
| **+ Add bike** | Title, model, description, color, photo, purchase date, seller, purchase price, extra cost (repairs, papers, transport), and asking price. |
| **Edit / Sell** | Open a bike, then fill in the **Sale** section: date, price, customer name, phone and address. Use **Undo sale** if you make a mistake. |

**Profit** for a sold bike = sale price − (purchase price + extra cost).

---

## 4. Publish it for customers (free)

Recommended free setup:

| Part | Service | Cost |
|---|---|---|
| Database | MongoDB Atlas M0 | Free (512 MB) |
| API (.NET) | Render web service (Docker) | Free tier |
| Website (Angular) | Netlify or Cloudflare Pages | Free |

Free tiers and limits change over time, so check each provider's pricing page before you sign up.

### 4a. Deploy the API on Render
1. Push the `bike-gallery` folder to a GitHub repository (free GitHub account).
2. On https://render.com, click **New → Web Service**, connect the repository, and set **Root Directory** to `backend`. Render detects the `Dockerfile`.
3. Choose the **Free** instance type.
4. Under **Environment**, add:
   - `AdminKey` = your admin key
   - `Mongo__ConnectionString` = your Atlas connection string
   - `AllowedOrigins__0` = your website address, e.g. `https://prasad-bikes.netlify.app` (add this after step 4b)
5. Deploy. Your API address looks like `https://prasad-bike-api.onrender.com`.

Free Render services sleep after about 15 minutes without traffic. The first visit after a sleep can take about 30–60 seconds.

### 4b. Deploy the website on Netlify
1. Set the API address in `frontend/src/environments/environment.prod.ts` (`apiUrl`).
2. Build the site:
   ```powershell
   cd frontend
   npx ng build --configuration production
   ```
3. On https://app.netlify.com, drag the folder `frontend/dist/frontend/browser` onto the deploy area, or connect your GitHub repository (base directory `frontend`, build command `npm run build -- --configuration production`, publish directory `dist/frontend/browser`).
4. Netlify gives you a free link such as `https://prasad-bikes.netlify.app`. Share this link with customers.
5. Go back to Render and set `AllowedOrigins__0` to that link. Redeploy the API.

The `_redirects` file in `frontend/public` keeps `/admin` pages working after a refresh.

### 4c. Security notes
- Customers only see the public catalog. Cost and profit data are only available through the admin key.
- Keep the admin key private. Anyone with the key can see your financial data.
- Your data lives in MongoDB Atlas, so it is not lost when Render restarts.
- Photos are stored in the database (up to 3 MB each), which avoids the free host's temporary disk.
- For a larger shop (thousands of bikes), add MongoDB indexes and move filtering into database queries.

---

## Project layout
```
bike-gallery/
  backend/                 .NET 9 Web API
    Controllers/           Bikes, Dashboard, Images, Public catalog, Auth
    Models/                Bike, Sale, BikeImage (MongoDB documents)
    Services/              BikeService (CRUD, sale, photos), DashboardService (profit, trends)
    Dtos/                  Request and response shapes
    Infrastructure/        Admin key filter, Mongo settings
    Dockerfile             For Render
  frontend/                Angular 20 app
    src/app/pages/         catalog, login, dashboard, bikes (list + form)
    src/app/core/          API client, auth, interceptor, guard, models
    src/environments/      Dev and production API address
```
