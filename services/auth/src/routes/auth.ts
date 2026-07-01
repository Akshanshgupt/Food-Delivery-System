import express from 'express'
import { addUserRole, loginUser, myProfile } from '../controllers/auth.js';
import { isAuth } from '../middlewares/isAuth.js';


const router = express.Router()

router.post("/login",loginUser)
router.put("/add/role",isAuth,addUserRole)
router.get("/me",isAuth,myProfile)
// router.get("/test", (req, res) => {
//   res.json({ message: "auth route working" });
// });

export default router;

