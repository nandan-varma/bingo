import React, { useState, useEffect, useRef } from "react";
import { findDOMNode } from "react-dom";

// A React component that takes an id and generates a table with random numbers based on id
const BingoBoard = ({ array, toggled , select }) => {
  const toggleChecked = event => {
    event.currentTarget.classList.add('checked');
    console.log(event.currentTarget);
  }
  // Render the table using Material UI components
  return (
    <>
      <a>{toggled}</a>
      <table className="game-table">
        <tbody>
          {array.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td className="game-border" key={cellIndex}>
                  <button onClick={toggleChecked} className={(toggled.includes(cell)) ? "game-block checked" : "game-block"}>{cell}</button>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
};

export default BingoBoard;