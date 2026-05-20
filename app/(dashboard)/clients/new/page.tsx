import { ClientForm } from "@/components/forms/client-form";

export default function NewClientPage() {
  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <h1 className="text-2xl font-bold mb-6">Add New Client</h1>
      <ClientForm />
    </div>
  );
}
