import React from 'react';

export default function Background(): React.ReactElement {
  return (
    <>
      <div className="film-strip" aria-hidden="true" />
      <div className="noise" aria-hidden="true" />
    </>
  );
}
