import { UiverseLoader } from "@/components/ui-elements/UiverseLoader";
export default function Loading() {
  return (
    <div className="grid min-h-[60vh] place-items-center px-4">
      <UiverseLoader label="Loading Dotspot" />
    </div>
  );
}
