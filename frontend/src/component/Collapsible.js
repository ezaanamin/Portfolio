import React from 'react';

/** Smooth height transition via grid-template-rows (no measured heights). */
function Collapsible({ open, id, children }) {
  return (
    <div className={`collapsible${open ? ' is-open' : ''}`} id={id}>
      <div className="collapsible__inner">{children}</div>
    </div>
  );
}

export default Collapsible;
