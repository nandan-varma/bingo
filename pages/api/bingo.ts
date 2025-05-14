// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import { NextApiRequest, NextApiResponse } from 'next'
import { generateBingoBoard } from '../../utils/bingoBoard';

type Data = {
  board?: number[];
  error?: string;
}

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<Data>
) {
  if (req.method === 'POST') {
    try {
      const { seed } = req.body;
      
      if (!seed) {
        return res.status(400).json({ error: 'Seed is required' });
      }
      
      const board = generateBingoBoard(seed);
      return res.status(200).json({ board });
    } catch (error) {
      console.error('Error generating bingo board:', error);
      return res.status(500).json({ error: 'Failed to generate bingo board' });
    }
  } else {
    res.status(200).json({ board: generateBingoBoard(Date.now().toString()) });
  }
}
