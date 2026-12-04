import { useQueryClient } from "@tanstack/react-query";
import {
  queryKeys,
  useContactsQuery,
  useRemoveContactMutation,
  useAddContactMutation,
} from "../services/chatQueries";

export const useContacts = () => {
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
      throw new Error(result.data.message || "failed to add contact");
    }
    await queryClient.invalidateQueries({
      queryKey: queryKeys.contacts(),
    });
    return result;
  }
  return {
    contacts: contactsQuery.data?.data?.data || [],
    isLoading: contactsQuery.isLoading,
    queryError: contactsQuery.error,

    handleRemoveContact,
    isRemoving: removeContactMutation.isPending,

    handleAddContact,
    isAdding: addContactMutation.isPending,
  };
};
