import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Database from "better-sqlite3";
import path from "path";
import {fileURLToPath} from "url";

dotenv.config();
const __dirname=path.dirname(fileURLToPath(import.meta.url));
const db=new Database(path.join(__dirname,"../foodhub.db"));
db.pragma("journal_mode=WAL");
db.exec(`
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT NOT NULL,email TEXT UNIQUE NOT NULL,phone TEXT,password TEXT NOT NULL,role TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'active',created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS restaurants(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT NOT NULL,city TEXT NOT NULL,cuisine TEXT,rating REAL DEFAULT 4.5,image TEXT,active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS foods(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT NOT NULL,category TEXT NOT NULL,price REAL NOT NULL,rating REAL DEFAULT 4.5,restaurant_id INTEGER,description TEXT,image TEXT,active INTEGER DEFAULT 1,FOREIGN KEY(restaurant_id) REFERENCES restaurants(id));
CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER NOT NULL,total REAL NOT NULL,status TEXT DEFAULT 'placed',delivery_id INTEGER,delivery_address TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(user_id) REFERENCES users(id),FOREIGN KEY(delivery_id) REFERENCES users(id));
CREATE TABLE IF NOT EXISTS order_items(id INTEGER PRIMARY KEY AUTOINCREMENT,order_id INTEGER NOT NULL,food_id INTEGER NOT NULL,name TEXT NOT NULL,price REAL NOT NULL,quantity INTEGER NOT NULL,FOREIGN KEY(order_id) REFERENCES orders(id),FOREIGN KEY(food_id) REFERENCES foods(id));
`);

const seedRestaurants=[
["Spice Route","Chennai","Modern Indian",4.8,"https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1000&q=85"],
["Madras Tiffin","Chennai","South Indian",4.7,"https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1000&q=85"],
["Hyderabad House","Hyderabad","Biryani & Mughlai",4.9,"https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=85"],
["The Urban Fork","Bengaluru","Indian Fusion",4.8,"https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1000&q=85"],
["Chennai Spice","Chennai","Chettinad",4.7,"https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1000&q=85"],
["Punjabi Zaika","Delhi","Punjabi",4.8,"https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=1000&q=85"],
["Wok & Bowl","Mumbai","Indo-Chinese",4.6,"https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=1000&q=85"],
["Saffron Sweets","Coimbatore","Indian Desserts",4.8,"https://images.unsplash.com/photo-1571115177098-24ec42ed204d?auto=format&fit=crop&w=1000&q=85"]
];
if(db.prepare("SELECT COUNT(*) c FROM restaurants").get().c===0){
 const ins=db.prepare("INSERT INTO restaurants(name,city,cuisine,rating,image) VALUES(?,?,?,?,?)");
 seedRestaurants.forEach(x=>ins.run(...x));
}
const rids=Object.fromEntries(db.prepare("SELECT id,name FROM restaurants").all().map(r=>[r.name,r.id]));
const seedFoods=[
["Butter Chicken","North Indian",299,4.9,"Spice Route","Rich tomato-butter curry with tender chicken.","https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=900&q=85"],
["Masala Dosa","South Indian",149,4.8,"Madras Tiffin","Crispy dosa with potato masala and sambar.","https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=85"],
["Chicken Biryani","Biryani",279,4.9,"Hyderabad House","Fragrant basmati rice layered with spiced chicken.","https://images.unsplash.com/photo-1563379091339-03246963d96c?auto=format&fit=crop&w=900&q=85"],
["Paneer Tikka","North Indian",239,4.7,"The Urban Fork","Smoky grilled paneer with peppers and spices.","https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=900&q=85"],
["Margherita Pizza","Pizza",299,4.8,"Olive & Ember","Classic tomato, mozzarella and basil.","https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=85"],
["Chicken 65","Starters",229,4.7,"Chennai Spice","Crispy South Indian style spiced chicken.","https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=85"],
["Palak Paneer","North Indian",219,4.7,"Punjabi Zaika","Paneer simmered in creamy spinach gravy.","https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=900&q=85"],
["Idli Sambar","South Indian",119,4.8,"Madras Tiffin","Soft steamed idlis with hot sambar.","https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=900&q=85"],
["Mutton Biryani","Biryani",349,4.9,"Hyderabad House","Slow-cooked mutton with aromatic rice.","https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?auto=format&fit=crop&w=900&q=85"],
["Chole Bhature","North Indian",189,4.6,"Punjabi Zaika","Spiced chickpeas with fluffy bhature.","https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&w=900&q=85"],
["Veg Hakka Noodles","Chinese",199,4.6,"Wok & Bowl","Wok-tossed noodles with fresh vegetables.","https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=900&q=85"],
["Gulab Jamun","Desserts",99,4.8,"Saffron Sweets","Warm syrup-soaked milk dumplings.","https://images.unsplash.com/photo-1666190094762-6d8d4e6d3b6f?auto=format&fit=crop&w=900&q=85"]
]
if(db.prepare("SELECT COUNT(*) c FROM foods").get().c===0){
 const ins=db.prepare("INSERT INTO foods(name,category,price,rating,restaurant_id,description,image) VALUES(?,?,?,?,?,?,?)");
 for(const [n,c,p,rt,r,d,img] of seedFoods){let rid=rids[r]||rids["Spice Route"];ins.run(n,c,p,rt,rid,d,img)}
}
const hash=p=>bcrypt.hashSync(p,10);
const seedUser=(name,email,phone,password,role,status="active")=>{
 if(!db.prepare("SELECT id FROM users WHERE email=?").get(email)) db.prepare("INSERT INTO users(name,email,phone,password,role,status) VALUES(?,?,?,?,?,?)").run(name,email,phone,hash(password),role,status);
};
seedUser("FoodHub Admin","admin@foodhub.com","9000000000","FH@Admin2026","admin");
seedUser("FoodHub Customer","customer@foodhub.com","9000000001","FH@Customer2026","customer");
seedUser("Arun Kumar","arun@example.com","9876543210","FH@Delivery2026","delivery","approved");
seedUser("Rahul M","rahul@example.com","9123456780","delivery123","delivery","pending");

const app=express(); app.use(cors({origin:process.env.CLIENT_URL||"http://localhost:5173"}));app.use(express.json({limit:"2mb"}));
const sign=u=>jwt.sign({id:u.id,role:u.role},process.env.JWT_SECRET||"dev-secret-change-me",{expiresIn:"7d"});
function auth(req,res,next){try{const t=(req.headers.authorization||"").replace("Bearer ","");req.user=jwt.verify(t,process.env.JWT_SECRET||"dev-secret-change-me");next()}catch{return res.status(401).json({message:"Authentication required"})}}
function role(...roles){return(req,res,next)=>roles.includes(req.user.role)?next():res.status(403).json({message:"Access denied"})}
app.get("/api/health",(req,res)=>res.json({ok:true}));
app.post("/api/auth/register",async(req,res)=>{const {name,email,phone,password,role="customer"}=req.body;if(!name||!email||!password||!["customer","delivery"].includes(role))return res.status(400).json({message:"Invalid registration data"});try{const status=role==="delivery"?"pending":"active";const info=db.prepare("INSERT INTO users(name,email,phone,password,role,status) VALUES(?,?,?,?,?,?)").run(name,email,phone,hash(password),role,status);res.status(201).json({message:role==="delivery"?"Registration submitted. Wait for admin approval.":"Account created successfully.",status,id:info.lastInsertRowid})}catch(e){res.status(409).json({message:"Email already registered"})}});
app.post("/api/auth/login",(req,res)=>{const {email,password,role}=req.body;const u=db.prepare("SELECT * FROM users WHERE email=? AND role=?").get(email,role);if(!u||!bcrypt.compareSync(password,u.password))return res.status(401).json({message:"Invalid login details"});if(u.role==="delivery"&&u.status!=="approved")return res.status(403).json({message:"Your delivery account is waiting for admin approval."});res.json({token:sign(u),user:{id:u.id,name:u.name,email:u.email,phone:u.phone,role:u.role}})});
app.get("/api/me",auth,(req,res)=>{const u=db.prepare("SELECT id,name,email,phone,role,status FROM users WHERE id=?").get(req.user.id);res.json(u)});

app.get("/api/restaurants",(req,res)=>res.json(db.prepare("SELECT * FROM restaurants WHERE active=1 ORDER BY rating DESC").all()));
app.post("/api/restaurants",auth,role("admin"),(req,res)=>{const {name,city,cuisine,rating=4.5,image}=req.body;if(!name||!city||!image)return res.status(400).json({message:"Name, city and image are required"});const x=db.prepare("INSERT INTO restaurants(name,city,cuisine,rating,image) VALUES(?,?,?,?,?)").run(name,city,cuisine,rating,image);res.status(201).json(db.prepare("SELECT * FROM restaurants WHERE id=?").get(x.lastInsertRowid))});
app.delete("/api/restaurants/:id",auth,role("admin"),(req,res)=>{db.prepare("UPDATE restaurants SET active=0 WHERE id=?").run(req.params.id);res.json({message:"Restaurant removed"})});

app.get("/api/foods",(req,res)=>{const {search="",category="All"}=req.query;let q=`SELECT f.*,r.name restaurant FROM foods f LEFT JOIN restaurants r ON r.id=f.restaurant_id WHERE f.active=1`;const p=[];if(category&&category!=="All"){q+=" AND f.category=?";p.push(category)}if(search){q+=" AND (f.name LIKE ? OR r.name LIKE ?)";p.push("%"+search+"%","%"+search+"%")}q+=" ORDER BY f.rating DESC";res.json(db.prepare(q).all(...p))});
app.post("/api/foods",auth,role("admin"),(req,res)=>{const {name,category,price,rating=4.5,restaurant_id,description="",image}=req.body;if(!name||!category||!price||!image)return res.status(400).json({message:"Name, category, price and image are required"});const x=db.prepare("INSERT INTO foods(name,category,price,rating,restaurant_id,description,image) VALUES(?,?,?,?,?,?,?)").run(name,category,price,rating,restaurant_id||null,description,image);res.status(201).json(db.prepare("SELECT f.*,r.name restaurant FROM foods f LEFT JOIN restaurants r ON r.id=f.restaurant_id WHERE f.id=?").get(x.lastInsertRowid))});
app.delete("/api/foods/:id",auth,role("admin"),(req,res)=>{db.prepare("UPDATE foods SET active=0 WHERE id=?").run(req.params.id);res.json({message:"Food removed"})});

app.post("/api/orders",auth,role("customer"),(req,res)=>{const {items,address}=req.body;if(!Array.isArray(items)||!items.length||!address)return res.status(400).json({message:"Cart and delivery address are required"});let total=0;const detailed=[];for(const i of items){const f=db.prepare("SELECT * FROM foods WHERE id=? AND active=1").get(i.food_id);if(!f)return res.status(400).json({message:"Food item unavailable"});const qty=Math.max(1,Number(i.quantity||1));total+=f.price*qty;detailed.push({f,qty})}const tx=db.transaction(()=>{const o=db.prepare("INSERT INTO orders(user_id,total,delivery_address,status) VALUES(?,?,?,'placed')").run(req.user.id,total,address);const ins=db.prepare("INSERT INTO order_items(order_id,food_id,name,price,quantity) VALUES(?,?,?,?,?)");detailed.forEach(x=>ins.run(o.lastInsertRowid,x.f.id,x.f.name,x.f.price,x.qty));return o.lastInsertRowid});const id=tx();res.status(201).json({id,total,status:"placed"})});
app.get("/api/orders",auth,(req,res)=>{let orders;if(req.user.role==="customer")orders=db.prepare("SELECT o.*,u.name customer,d.name delivery FROM orders o JOIN users u ON u.id=o.user_id LEFT JOIN users d ON d.id=o.delivery_id WHERE o.user_id=? ORDER BY o.id DESC").all(req.user.id);else if(req.user.role==="delivery")orders=db.prepare("SELECT o.*,u.name customer FROM orders o JOIN users u ON u.id=o.user_id WHERE o.delivery_id=? OR (o.delivery_id IS NULL AND o.status IN ('placed','preparing','ready')) ORDER BY o.id DESC").all(req.user.id);else orders=db.prepare("SELECT o.*,u.name customer,d.name delivery FROM orders o JOIN users u ON u.id=o.user_id LEFT JOIN users d ON d.id=o.delivery_id ORDER BY o.id DESC").all();for(const o of orders)o.items=db.prepare("SELECT * FROM order_items WHERE order_id=?").all(o.id);res.json(orders)});
app.patch("/api/orders/:id/status",auth,(req,res)=>{const {status}=req.body;const allowed=["placed","preparing","ready","out_for_delivery","delivered","cancelled"];if(!allowed.includes(status))return res.status(400).json({message:"Invalid status"});const o=db.prepare("SELECT * FROM orders WHERE id=?").get(req.params.id);if(!o)return res.status(404).json({message:"Order not found"});if(req.user.role==="delivery"&&o.delivery_id!==req.user.id)return res.status(403).json({message:"Not your delivery"});db.prepare("UPDATE orders SET status=? WHERE id=?").run(status,o.id);res.json({message:"Order updated"})});
app.post("/api/orders/:id/assign",auth,role("admin"),(req,res)=>{const {delivery_id}=req.body;const d=db.prepare("SELECT id FROM users WHERE id=? AND role='delivery' AND status='approved'").get(delivery_id);if(!d)return res.status(400).json({message:"Approved delivery partner required"});db.prepare("UPDATE orders SET delivery_id=?,status='ready' WHERE id=?").run(delivery_id,req.params.id);res.json({message:"Delivery partner assigned"})});

app.get("/api/admin/stats",auth,role("admin"),(req,res)=>res.json({restaurants:db.prepare("SELECT COUNT(*) c FROM restaurants WHERE active=1").get().c,foods:db.prepare("SELECT COUNT(*) c FROM foods WHERE active=1").get().c,customers:db.prepare("SELECT COUNT(*) c FROM users WHERE role='customer'").get().c,pendingDeliveries:db.prepare("SELECT COUNT(*) c FROM users WHERE role='delivery' AND status='pending'").get().c,orders:db.prepare("SELECT COUNT(*) c FROM orders").get().c,revenue:db.prepare("SELECT COALESCE(SUM(total),0) s FROM orders WHERE status!='cancelled'").get().s}));
app.get("/api/admin/users",auth,role("admin"),(req,res)=>res.json(db.prepare("SELECT id,name,email,phone,role,status,created_at FROM users ORDER BY id DESC").all()));
app.patch("/api/admin/delivery/:id",auth,role("admin"),(req,res)=>{const {status}=req.body;if(!["approved","rejected","pending"].includes(status))return res.status(400).json({message:"Invalid status"});db.prepare("UPDATE users SET status=? WHERE id=? AND role='delivery'").run(status,req.params.id);res.json({message:"Delivery status updated"})});

app.listen(process.env.PORT||5000,()=>console.log(`FoodHub API running on http://localhost:${process.env.PORT||5000}`));