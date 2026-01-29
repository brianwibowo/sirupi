import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';

const router = Router();

router.post('/claim', async (req: Request, res: Response) => {
  const { userId, step } = req.body;

  if (!userId || !step) {
    return res.status(400).json({ error: 'Data tidak lengkap' });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) return res.status(404).json({ error: 'User not found' });

    const claimedList = user.claimedBoxes ? user.claimedBoxes.split(',') : [];
    if (claimedList.includes(String(step))) {
      return res.status(400).json({ error: 'Hadiah ini sudah diambil!' });
    }

    // REWARD MAPPING (Step -> Amount)
    const REWARD_MAPPING: Record<number, number> = {
      3: 50,    // Early Big Win
      5: 30,
      10: 20,
      15: 20,
      20: 25,
      25: 30,
      30: 35,
      40: 40,
      50: 50,
      60: 60,
      75: 75,
      80: 80,
      90: 100,
      100: 150  // Grand Prize
    };

    // Default reward jika step tidak ada di mapping (fallback)
    const REWARD_AMOUNT = REWARD_MAPPING[step] || 5;

    const newClaimedList = [...claimedList, step].join(',');

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        puzzlePieces: { increment: REWARD_AMOUNT },
        claimedBoxes: newClaimedList
      }
    });

    res.json({
      success: true,
      puzzlePieces: updatedUser.puzzlePieces,
      claimedBoxes: updatedUser.claimedBoxes,
      rewardAmount: REWARD_AMOUNT
    });

  } catch (error) {
    res.status(500).json({ error: 'Gagal klaim hadiah' });
  }
});

export default router;
