"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Plus, Trash2, Layers } from "lucide-react";
import type { ProductVariantInput } from "@/modules/catalog/schema";

interface VariantEditorProps {
  hasVariants: boolean;
  onHasVariantsChange: (hasVariants: boolean) => void;
  variantAttributeName: string;
  onVariantAttributeNameChange: (name: string) => void;
  variants: ProductVariantInput[];
  onChange: (variants: ProductVariantInput[]) => void;
}

export function VariantEditor({
  hasVariants,
  onHasVariantsChange,
  variantAttributeName,
  onVariantAttributeNameChange,
  variants,
  onChange,
}: VariantEditorProps) {
  const handleAddRow = () => {
    onChange([
      ...variants,
      {
        optionValue: "",
        price: 0,
        salePrice: null,
        stockQty: 0,
        isDefault: false,
      },
    ]);
  };

  const handleUpdateRow = (
    index: number,
    field: keyof ProductVariantInput,
    value: string | number | boolean | null | undefined
  ) => {
    const updated = [...variants];
    updated[index] = {
      ...updated[index],
      [field]: value,
    };
    onChange(updated);
  };

  const handleRemoveRow = (index: number) => {
    if (variants.length <= 1) return;
    onChange(variants.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      {/* Toggle Has Variants */}
      <div className="flex items-center justify-between p-3 border rounded-lg bg-card">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary-surface text-primary flex items-center justify-center">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <span className="font-semibold text-sm block">Sản phẩm có nhiều biến thể</span>
            <span className="text-xs text-muted-foreground">
              Bật nếu sản phẩm có nhiều kích cỡ, màu sắc hoặc dung tích khác nhau.
            </span>
          </div>
        </div>
        <Switch
          checked={hasVariants}
          onCheckedChange={(checked) => {
            onHasVariantsChange(checked);
            if (checked && variants.length === 0) {
              onChange([
                { optionValue: "Size 1", price: 100000, salePrice: null, stockQty: 10, isDefault: false },
                { optionValue: "Size 2", price: 150000, salePrice: null, stockQty: 10, isDefault: false },
              ]);
            }
          }}
        />
      </div>

      {/* Variant Table when Enabled */}
      {hasVariants && (
        <div className="space-y-4 p-4 border border-border rounded-xl bg-card animate-in fade-in-0 duration-200">
          <div className="space-y-2 max-w-sm">
            <Label htmlFor="variantAttributeName">
              Tên thuộc tính phân loại * (ví dụ: Dung tích, Kích thước, Màu sắc)
            </Label>
            <Input
              id="variantAttributeName"
              placeholder="ví dụ: Dung tích"
              value={variantAttributeName}
              onChange={(e) => onVariantAttributeNameChange(e.target.value)}
              required={hasVariants}
            />
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-1/4">Giá trị biến thể *</TableHead>
                  <TableHead className="w-1/4">Giá gốc (VNĐ) *</TableHead>
                  <TableHead className="w-1/4">Giá KM (VNĐ)</TableHead>
                  <TableHead className="w-1/6">Tồn kho *</TableHead>
                  <TableHead className="w-12 text-center"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {variants.map((v, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Input
                        placeholder="ví dụ: 500ml"
                        value={v.optionValue ?? ""}
                        onChange={(e) => handleUpdateRow(index, "optionValue", e.target.value)}
                        required
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        min="0"
                        step="1000"
                        value={v.price}
                        onChange={(e) => handleUpdateRow(index, "price", Number(e.target.value))}
                        required
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        min="0"
                        step="1000"
                        placeholder="Để trống nếu không KM"
                        value={v.salePrice ?? ""}
                        onChange={(e) =>
                          handleUpdateRow(
                            index,
                            "salePrice",
                            e.target.value ? Number(e.target.value) : null
                          )
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        min="0"
                        value={v.stockQty}
                        onChange={(e) => handleUpdateRow(index, "stockQty", Number(e.target.value))}
                        required
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={variants.length <= 1}
                        className="text-destructive hover:bg-destructive-surface hover:text-destructive"
                        onClick={() => handleRemoveRow(index)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAddRow}
            className="text-primary hover:bg-primary-surface border-dashed"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Thêm dòng biến thể
          </Button>
        </div>
      )}
    </div>
  );
}
