import React, { useState, useEffect } from "react";

// A React component that takes an id and generates a table with random numbers based on id
const BingoBoard = ({array}) => {
  // Render the table using Material UI components
  return (
    <>
    <table className="game-table">
      <tbody>
        {array.map((row, rowIndex) => (
          <tr key={rowIndex}>
            {row.map((cell, cellIndex) => (
              <td className="game-border" key={cellIndex}><div className="game-block">{cell}</div></td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
    </>
  );
};

export default BingoBoard;