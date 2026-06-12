import { Label } from "@/components/ui/label";
import { Input, type InputProps } from "@/components/ui/input";

type FieldProps = InputProps & {
  label: string;
  name: string;
};

export function Field({ label, name, ...props }: FieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} {...props} />
    </div>
  );
}
