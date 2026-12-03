import React, { useState, useRef, useEffect } from 'react';

// Shared Home contact control; inner forms retain native required validation.
export default function ContactSelect({ name, id, placeholder, options, value, onChange, required = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [invalid, setInvalid] = useState(false);
  function choose(nextValue) { setInvalid(false); onChange(nextValue); }

  function handleKeyboard(event) {
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex(index => event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1
        : (index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length);
    } else if (isOpen && ['Enter', ' '].includes(event.key)) {
      event.preventDefault();
      if (options[activeIndex]) choose(options[activeIndex].value);
      setIsOpen(false);
    } else if (event.key === 'Escape' || event.key === 'Tab') {
      setIsOpen(false);
    }
  }

  useEffect(() => {
    const handlePointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    if (isOpen) {
      document.addEventListener('pointerdown', handlePointerDown);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div className="ra-custom-select-wrapper custom-select-wrapper" ref={containerRef}>
      {required ? (
        <select className="visually-hidden" tabIndex={-1} aria-hidden="true" name={name} value={value}
          required onChange={event => choose(event.target.value)}
          onInvalid={event => { event.preventDefault(); setInvalid(true); triggerRef.current?.focus(); }}>
          <option value="">{placeholder}</option>
          {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      ) : <input type="hidden" name={name} value={value} />}
      {invalid && <span id={`${id}-error`} className="visually-hidden" role="alert">{placeholder}</span>}
      <button
        id={id}
        ref={triggerRef}
        type="button"
        className={`ra-custom-select-trigger custom-select-trigger ${isOpen ? 'is-open' : ''}`}
        onClick={() => {
          setActiveIndex(Math.max(0, options.findIndex(option => option.value === value)));
          setIsOpen(prev => !prev);
        }}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={`${id}-options`}
        aria-activedescendant={isOpen ? `${id}-option-${activeIndex}` : undefined}
        onKeyDown={handleKeyboard}
        onBlur={event => { if (!event.currentTarget.parentElement.contains(event.relatedTarget)) setIsOpen(false); }}
      >
        <span className={`ra-selected-text selected-text ${!selectedOption ? 'is-placeholder' : ''}`}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <svg
          className="ra-chevron-icon chevron-icon"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M6 9L12 15L18 9"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {isOpen && (
        <ul id={`${id}-options`} aria-label={placeholder} className="ra-custom-select-dropdown custom-select-dropdown" role="listbox">
          {options.map((opt, index) => {
            const isSelected = opt.value === value;
            return (
              <li
                key={opt.value}
                id={`${id}-option-${index}`}
                role="option"
                onMouseDown={event => event.preventDefault()}
                aria-selected={isSelected}
                className={`ra-custom-select-option custom-select-option ${isSelected ? 'is-selected' : ''}`}
                onClick={() => {
                  choose(opt.value);
                  setIsOpen(false);
                  setActiveIndex(index);
                  triggerRef.current?.focus();
                }}
              >
                <span>{opt.label}</span>
                {isSelected && (
                  <svg
                    className="ra-check-icon check-icon"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M20 6L9 17L4 12"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
