"use client";

import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
  DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";

export default function CategoriesPage() {
  const utils = trpc.useUtils();
  const { toast } = useToast();

  const { data: categories, isLoading } = trpc.category.list.useQuery();

  const createCat = trpc.category.create.useMutation({
    onMutate: async (vars) => {
      await utils.category.list.cancel();
      const prev = utils.category.list.getData();
      utils.category.list.setData(undefined, (old) => {
        const optimistic = {
          id: Date.now(),
          name: vars.name,
          description: vars.description ?? null,
          slug: "creating-" + Date.now(),
          createdAt: new Date(),
        };
        return old ? [optimistic, ...old] : [optimistic];
      });
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) utils.category.list.setData(undefined, ctx.prev);
      toast({ title: "Create failed", description: "Please try again.", variant: "destructive" });
    },
    onSuccess: () => toast({ title: "Category created" }),
    onSettled: () => utils.category.list.invalidate(),
  });

  const updateCat = trpc.category.update.useMutation({
    onMutate: async (vars) => {
      await utils.category.list.cancel();
      const prev = utils.category.list.getData();
      utils.category.list.setData(undefined, (old) =>
        old?.map((c) =>
          c.id === vars.id
            ? {
                ...c,
                name: vars.name ?? c.name,
                description: vars.description ?? c.description,
              }
            : c
        ) ?? []
      );
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) utils.category.list.setData(undefined, ctx.prev);
      toast({ title: "Update failed", description: "Please try again.", variant: "destructive" });
    },
    onSuccess: () => toast({ title: "Category updated" }),
    onSettled: () => utils.category.list.invalidate(),
  });

  const deleteCat = trpc.category.remove.useMutation({
    onMutate: async (vars) => {
      await utils.category.list.cancel();
      const prev = utils.category.list.getData();
      utils.category.list.setData(undefined, (old) => old?.filter((c) => c.id !== vars.id) ?? []);
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) utils.category.list.setData(undefined, ctx.prev);
      toast({ title: "Delete failed", description: "Please try again.", variant: "destructive" });
    },
    onSuccess: () => toast({ title: "Category deleted" }),
    onSettled: () => utils.category.list.invalidate(),
  });

  return (
    <main className="max-w-5xl mx-auto p-4 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Categories</h1>
        <NewCategoryDialog onCreate={(v) => createCat.mutateAsync(v)} />
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="grid grid-cols-12 px-4 py-3 text-sm font-medium border-b bg-muted/40">
          <div className="col-span-4">Name</div>
          <div className="col-span-6">Description</div>
          <div className="col-span-2 text-right">Actions</div>
        </div>

        {isLoading ? (
          <div className="p-4 text-sm text-muted-foreground">Loading categories…</div>
        ) : (categories ?? []).length === 0 ? (
          <div className="p-4 text-sm text-muted-foreground">No categories yet.</div>
        ) : (
          (categories ?? []).map((c) => (
            <div key={c.id} className="grid grid-cols-12 items-center px-4 py-3 border-b last:border-b-0">
              <div className="col-span-4">{c.name}</div>
              <div className="col-span-6 text-sm text-muted-foreground">{c.description}</div>
              <div className="col-span-2 flex items-center justify-end gap-2">
                <EditCategoryDialog
                  category={c}
                  onSave={(v) => updateCat.mutateAsync(v)}
                />
                <DeleteCategoryDialog
                  name={c.name}
                  onConfirm={() => deleteCat.mutate({ id: c.id })}
                />
              </div>
            </div>
          ))
        )}
      </Card>
    </main>
  );
}

function NewCategoryDialog({
  onCreate,
}: {
  onCreate: (v: { name: string; description?: string }) => Promise<unknown>;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button>Create Category</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New Category</DialogTitle>
          <DialogDescription>Auto-generates slug from name.</DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <Input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input placeholder="Description (optional)" value={desc} onChange={(e) => setDesc(e.target.value)} />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button
            onClick={async () => {
              await onCreate({ name, description: desc || undefined });
              setName(""); setDesc(""); setOpen(false);
            }}
          >
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function EditCategoryDialog({
  category,
  onSave,
}: {
  category: { id: number; name: string; description?: string | null };
  onSave: (v: { id: number; name?: string; description?: string | null }) => Promise<unknown>;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(category.name);
  const [desc, setDesc] = useState<string>(category.description ?? "");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant="outline" size="sm">Edit</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Category</DialogTitle>
          <DialogDescription>Change the category name or description.</DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <Input value={name} onChange={(e) => setName(e.target.value)} />
          <Input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Description (optional)" />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button
            onClick={async () => {
              await onSave({
                id: category.id,
                name: name.trim() || undefined,
                description: desc.trim() || null,
              });
              setOpen(false);
            }}
          >
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DeleteCategoryDialog({
  name,
  onConfirm,
}: {
  name: string;
  onConfirm: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant="destructive" size="sm">Delete</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Category</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete "{name}"? Posts will simply lose the category link.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button
            variant="destructive"
            onClick={() => {
              onConfirm();
              setOpen(false);
            }}
          >
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
