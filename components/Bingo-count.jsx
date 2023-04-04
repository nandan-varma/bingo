import { useState,React } from "react";

export function BingoCount({ number }) {
  const [strikes, setStrikes] = useState([]);

  function handleStrike(index) {
    if (strikes.includes(index)) {
      setStrikes(strikes.filter(i => i !== index));
    } else {
      setStrikes([...strikes, index]);
    }
  }

  const letters = ["B", "I", "N", "G", "O"];
  const strikeCount = Math.min(letters.length, number);

  if(number == 5){
    return <span>Game Completed</span>
  }
  return (
    <div>
      {letters.map((letter, index) => (
        <span
          key={index}
          style={{ textDecoration: strikes.includes(index) ? "line-through" : "none" }}
          className={strikeCount > index ? "letter done" : "letter not-done"}
        >
          { letter }
        </span>
      ))}
    </div>
  );
}