import React, { useState } from "react";
import apiRequest from "../../services/api";

const AddForm = ({ email, setEmail, error, setError, getContacts }) => {
  async function submitHandler(e) {
    e.preventDefault();
    try {
      setError("");
      const result = await apiRequest("POST", { email: email }, "/api/contact");
      if (!result.ok) {
        return setError(result.data.message);
      }
      await getContacts();
      setEmail("");
    } catch (err) {
      console.log(err.message);
      setError("something went wrong");
    }
  }

  return (
    <div className="w-full">
      <form onSubmit={submitHandler} className="flex w-full items-center gap-2">
        <input
          className="min-w-0 flex-1 rounded-full border border-outline-variant bg-surface-container-lowest px-3 py-2.5 font-body text-body-sm text-on-surface outline-none transition-colors duration-state-change placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/15"
          type="email"
          placeholder="Add contact by email..."
          aria-label="Contact email"
          value={email}
          required={true}
          onChange={(e) => {
            setEmail(e.target.value);
          }}
        />

        <button
          type="submit"
          className="flex shrink-0 items-center gap-1.5 rounded-full bg-primary px-4 py-2.5 font-label text-label-md text-on-primary transition-colors duration-state-change hover:bg-secondary active:scale-95"
        >
          <span>Add</span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </form>

      {error && (
        <p className="mt-2 px-2 font-body text-body-sm text-error">{error}</p>
      )}
    </div>
  );
};

export default AddForm;
