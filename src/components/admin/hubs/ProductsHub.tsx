import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProductManagement } from "@/components/admin/ProductManagement";
import { GamePageDescriptionsManager } from "@/components/admin/GamePageDescriptionsManager";

export const ProductsHub = ({ defaultTab = "products" }: { defaultTab?: string }) => {
  return (
    <Tabs defaultValue={defaultTab} className="w-full space-y-4">
      <TabsList className="bg-[#0b0f19] border border-blue-900/40 text-slate-300">
        <TabsTrigger value="products" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:shadow-[0_0_15px_rgba(37,99,235,0.35)]">Product Management</TabsTrigger>
        <TabsTrigger value="descriptions" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:shadow-[0_0_15px_rgba(37,99,235,0.35)]">Page Descriptions</TabsTrigger>
      </TabsList>
      <TabsContent value="products"><ProductManagement /></TabsContent>
      <TabsContent value="descriptions"><GamePageDescriptionsManager /></TabsContent>
    </Tabs>
  );
};
