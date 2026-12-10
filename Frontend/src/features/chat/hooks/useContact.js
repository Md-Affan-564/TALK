import { useQueryClient } from "@tanstack/react-query";
import {
  queryKeys,
  useContactsQuery,
  useRemoveContactMutation,
  useAddContactMutation,
} from "../services/chatQueries";
import { useState } from "react";

export const useContacts = () => {
  const [email, setEmail] = useState("");
  const [formError, setError] = useState("");

  const contactsQuery = useContactsQuery();
  const queryClient = useQueryClient();

  const removeContactMutation = useRemoveContactMutation();
  const addContactMutation = useAddContactMutation();

  async function handleRemoveContact(contactId) {
    const result = await removeContactMutation.mutateAsync(contactId);

    if (!result.ok) {
      throw new Error(result.data.message || "Operation Failed");
    }

    await queryClient.invalidateQueries({
      queryKey: queryKeys.contacts(),
    });

    return result;
  }

  async function handleAddContact(email) {
    const result = await addContactMutation.mutateAsync(email);

    if (!result.ok) {
      throw new Error(result.data.message || "Failed to add contact");
    }

    await queryClient.invalidateQueries({
      queryKey: queryKeys.contacts(),
    });

    return result;
  }

  const contacts = contactsQuery.data?.data?.data || [];

  return {
    email,
    setEmail,
    contacts,

    isLoading: contactsQuery.isLoading,
    queryError: contactsQuery.error,

    handleRemoveContact,
    isRemoving: removeContactMutation.isPending,

    handleAddContact,
    isAdding: addContactMutation.isPending,

    formError,
    setError,
  };
};
