import { Router } from 'express';
import {
    createSessionHandler,
    getSessionHandler,
    endSessionHandler,
    joinSessionHandler,


} from '../controllers/session.controller.js';

const router = Router();

router.post('/', createSessionHandler);
router.post('/join', joinSessionHandler);
router.get('/', getSessionHandler);
router.delete('/', endSessionHandler);

export default router;
