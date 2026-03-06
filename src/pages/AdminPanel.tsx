import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useAdmin } from "@/hooks/useAdmin";
import { supabase } from "@/integrations/supabase/client";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Shield, CheckCircle, XCircle, Ban, Search, Trash2, Eye, Users, Clock, AlertTriangle } from "lucide-react";
import { PageLoadingSkeleton } from "@/components/PageSkeleton";

interface Lawyer {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  bar_council_id: string | null;
  location: string | null;
  experience_years: number;
  practice_areas: string[];
  status: string;
  rating: number | null;
  cases_handled: number | null;
  bio: string | null;
  created_at: string;
  registered_by: string | null;
}

export default function AdminPanel() {
  const { user } = useAuth();
  const { isAdmin, loading: adminLoading } = useAdmin();
  const navigate = useNavigate();
  const [lawyers, setLawyers] = useState<Lawyer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedLawyer, setSelectedLawyer] = useState<Lawyer | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ lawyer: Lawyer; action: string } | null>(null);

  useEffect(() => {
    if (!adminLoading && !isAdmin) {
      toast.error("Access denied. Admin privileges required.");
      navigate("/");
    }
  }, [adminLoading, isAdmin, navigate]);

  useEffect(() => {
    if (isAdmin) fetchLawyers();
  }, [isAdmin]);

  const fetchLawyers = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("lawyers")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Failed to fetch lawyers");
    } else {
      setLawyers((data as any[]) || []);
    }
    setLoading(false);
  };

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase
      .from("lawyers")
      .update({ status } as any)
      .eq("id", id);

    if (error) {
      toast.error("Failed to update: " + error.message);
    } else {
      toast.success(`Lawyer ${status === "approved" ? "approved" : status === "blocked" ? "blocked" : "updated"} successfully`);
      fetchLawyers();
    }
    setConfirmAction(null);
  };

  const deleteLawyer = async (id: string) => {
    const { error } = await supabase.from("lawyers").delete().eq("id", id);
    if (error) {
      toast.error("Failed to delete: " + error.message);
    } else {
      toast.success("Lawyer profile deleted");
      fetchLawyers();
    }
    setConfirmAction(null);
  };

  if (adminLoading) return <PageLoadingSkeleton />;
  if (!isAdmin) return null;

  const filtered = lawyers.filter(l =>
    l.name.toLowerCase().includes(search.toLowerCase()) ||
    (l.bar_council_id || "").toLowerCase().includes(search.toLowerCase()) ||
    (l.location || "").toLowerCase().includes(search.toLowerCase())
  );

  const pending = filtered.filter(l => l.status === "pending");
  const approved = filtered.filter(l => l.status === "approved");
  const blocked = filtered.filter(l => l.status === "blocked");

  const statusBadge = (status: string) => {
    switch (status) {
      case "approved": return <Badge className="bg-green-500/10 text-green-600 border-green-500/30">Approved</Badge>;
      case "blocked": return <Badge variant="destructive">Blocked</Badge>;
      default: return <Badge variant="secondary" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/30">Pending</Badge>;
    }
  };

  const LawyerTable = ({ data, showActions = true }: { data: Lawyer[]; showActions?: boolean }) => (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead className="hidden md:table-cell">Bar Council ID</TableHead>
            <TableHead className="hidden md:table-cell">Location</TableHead>
            <TableHead className="hidden lg:table-cell">Experience</TableHead>
            <TableHead>Status</TableHead>
            {showActions && <TableHead className="text-right">Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                No lawyers found
              </TableCell>
            </TableRow>
          ) : (
            data.map(lawyer => (
              <TableRow key={lawyer.id}>
                <TableCell>
                  <div>
                    <p className="font-medium">{lawyer.name}</p>
                    <p className="text-xs text-muted-foreground">{lawyer.email}</p>
                  </div>
                </TableCell>
                <TableCell className="hidden md:table-cell font-mono text-sm">{lawyer.bar_council_id || "—"}</TableCell>
                <TableCell className="hidden md:table-cell">{lawyer.location || "—"}</TableCell>
                <TableCell className="hidden lg:table-cell">{lawyer.experience_years} yrs</TableCell>
                <TableCell>{statusBadge(lawyer.status)}</TableCell>
                {showActions && (
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setSelectedLawyer(lawyer)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      {lawyer.status !== "approved" && (
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-green-600" onClick={() => setConfirmAction({ lawyer, action: "approve" })}>
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                      )}
                      {lawyer.status !== "blocked" && (
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-yellow-600" onClick={() => setConfirmAction({ lawyer, action: "block" })}>
                          <Ban className="h-4 w-4" />
                        </Button>
                      )}
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setConfirmAction({ lawyer, action: "delete" })}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );

  return (
    <Layout>
      <div className="container max-w-6xl mx-auto py-8 px-4 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-hero">
            <Shield className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Admin Panel</h1>
            <p className="text-sm text-muted-foreground">Manage lawyer registrations and profiles</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <CardContent className="flex items-center gap-3 pt-5">
              <Clock className="h-8 w-8 text-yellow-500" />
              <div>
                <p className="text-2xl font-bold">{lawyers.filter(l => l.status === "pending").length}</p>
                <p className="text-xs text-muted-foreground">Pending Review</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-3 pt-5">
              <Users className="h-8 w-8 text-green-500" />
              <div>
                <p className="text-2xl font-bold">{lawyers.filter(l => l.status === "approved").length}</p>
                <p className="text-xs text-muted-foreground">Active Lawyers</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-3 pt-5">
              <AlertTriangle className="h-8 w-8 text-destructive" />
              <div>
                <p className="text-2xl font-bold">{lawyers.filter(l => l.status === "blocked").length}</p>
                <p className="text-xs text-muted-foreground">Blocked Profiles</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, Bar Council ID, or location..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="pending">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="pending" className="gap-1">
              <Clock className="h-3.5 w-3.5" /> Pending ({pending.length})
            </TabsTrigger>
            <TabsTrigger value="approved" className="gap-1">
              <CheckCircle className="h-3.5 w-3.5" /> Approved ({approved.length})
            </TabsTrigger>
            <TabsTrigger value="blocked" className="gap-1">
              <Ban className="h-3.5 w-3.5" /> Blocked ({blocked.length})
            </TabsTrigger>
          </TabsList>
          <TabsContent value="pending"><LawyerTable data={pending} /></TabsContent>
          <TabsContent value="approved"><LawyerTable data={approved} /></TabsContent>
          <TabsContent value="blocked"><LawyerTable data={blocked} /></TabsContent>
        </Tabs>
      </div>

      {/* Detail Dialog */}
      <Dialog open={!!selectedLawyer} onOpenChange={() => setSelectedLawyer(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{selectedLawyer?.name}</DialogTitle>
            <DialogDescription>Lawyer Profile Details</DialogDescription>
          </DialogHeader>
          {selectedLawyer && (
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div><span className="text-muted-foreground">Bar Council ID:</span><br/><strong>{selectedLawyer.bar_council_id || "—"}</strong></div>
                <div><span className="text-muted-foreground">Status:</span><br/>{statusBadge(selectedLawyer.status)}</div>
                <div><span className="text-muted-foreground">Email:</span><br/>{selectedLawyer.email || "—"}</div>
                <div><span className="text-muted-foreground">Phone:</span><br/>{selectedLawyer.phone || "—"}</div>
                <div><span className="text-muted-foreground">Location:</span><br/>{selectedLawyer.location || "—"}</div>
                <div><span className="text-muted-foreground">Experience:</span><br/>{selectedLawyer.experience_years} years</div>
              </div>
              <div>
                <span className="text-muted-foreground">Practice Areas:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {selectedLawyer.practice_areas.map(a => (
                    <Badge key={a} variant="outline" className="capitalize text-xs">{(a as string).replace("_", " ")}</Badge>
                  ))}
                </div>
              </div>
              {selectedLawyer.bio && (
                <div><span className="text-muted-foreground">Bio:</span><p className="mt-1">{selectedLawyer.bio}</p></div>
              )}
              <div className="text-xs text-muted-foreground">Registered: {new Date(selectedLawyer.created_at).toLocaleDateString()}</div>
            </div>
          )}
          <DialogFooter className="gap-2">
            {selectedLawyer?.status !== "approved" && (
              <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => { updateStatus(selectedLawyer!.id, "approved"); setSelectedLawyer(null); }}>
                <CheckCircle className="h-4 w-4 mr-1" /> Approve
              </Button>
            )}
            {selectedLawyer?.status !== "blocked" && (
              <Button size="sm" variant="outline" className="text-yellow-600 border-yellow-500" onClick={() => { updateStatus(selectedLawyer!.id, "blocked"); setSelectedLawyer(null); }}>
                <Ban className="h-4 w-4 mr-1" /> Block
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Dialog */}
      <Dialog open={!!confirmAction} onOpenChange={() => setConfirmAction(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {confirmAction?.action === "approve" && "Approve Lawyer"}
              {confirmAction?.action === "block" && "Block Lawyer"}
              {confirmAction?.action === "delete" && "Delete Lawyer"}
            </DialogTitle>
            <DialogDescription>
              {confirmAction?.action === "approve" && `Are you sure you want to approve ${confirmAction.lawyer.name}? They will appear in the public directory.`}
              {confirmAction?.action === "block" && `Are you sure you want to block ${confirmAction.lawyer.name}? They will be hidden from the directory.`}
              {confirmAction?.action === "delete" && `Are you sure you want to permanently delete ${confirmAction.lawyer.name}'s profile? This cannot be undone.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmAction(null)}>Cancel</Button>
            {confirmAction?.action === "approve" && (
              <Button className="bg-green-600 hover:bg-green-700" onClick={() => updateStatus(confirmAction.lawyer.id, "approved")}>Approve</Button>
            )}
            {confirmAction?.action === "block" && (
              <Button variant="outline" className="text-yellow-600" onClick={() => updateStatus(confirmAction.lawyer.id, "blocked")}>Block</Button>
            )}
            {confirmAction?.action === "delete" && (
              <Button variant="destructive" onClick={() => deleteLawyer(confirmAction.lawyer.id)}>Delete</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
