import { useRouter } from 'next/router'
import BingoBoard from '../components/Bingo'

export async function getServerSideProps() {
  const router = useRouter()
  const { gameid } = router.query;
  function getBoard(seed) {
    // Shuffle function for a 5x5 array with a seed value
    function shuffleArray(seed, arr) {
      const rng = seedrandom(seed); // Seed the RNG with a value

      // Flatten the array into a 1D array
      let flatArray = arr.flat();

      // Shuffle the 1D array using Fisher-Yates algorithm
      for (let i = flatArray.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [flatArray[i], flatArray[j]] = [flatArray[j], flatArray[i]];
      }

      // Convert the shuffled 1D array back to a 5x5 array
      const board = [];
      for (let i = 0; i < 5; i++) {
        board.push(flatArray.slice(i * 5, (i + 1) * 5));
      }

      return board;
    }


    // Example usage
    const myArray = [
      [1, 2, 3, 4, 5],
      [6, 7, 8, 9, 10],
      [11, 12, 13, 14, 15],
      [16, 17, 18, 19, 20],
      [21, 22, 23, 24, 25]
    ];

    const m_board = shuffleArray(seed, myArray);
    console.log(data);
    return m_board;
  }
  let data = getBoard(gameid);
  return {props : {data}}
}

export default function Game({data}) {
  console.log(data)
  return (
    <>
      <p>game id : {gameid}</p>
      <BingoBoard array={data}></BingoBoard>
    </>
  )
}