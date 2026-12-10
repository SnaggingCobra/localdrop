import { Router } from 'express';
import {
    createSessionHandler,
    getSessionHandler,
    endSessionHandler,

} from '../controllers/session.controller.js';

const router = Router();

router.post('/', createSessionHandler);
router.get('/', getSessionHandler);
router.delete('/', endSessionHandler);

export default router;
