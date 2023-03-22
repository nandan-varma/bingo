// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import { NextApiRequest, NextApiResponse } from 'next'
import seedrandom from 'seedrandom';

export default function handler(
  req,
  res
) {
  res.status(200).json("bingo!")
}
