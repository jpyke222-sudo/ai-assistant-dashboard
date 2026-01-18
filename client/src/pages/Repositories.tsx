import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Github, Plus, Loader2, ExternalLink, GitBranch } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

export default function Repositories() {
  const { data: repositories, isLoading } = trpc.repositories.list.useQuery();
  const utils = trpc.useUtils();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [repoUrl, setRepoUrl] = useState("");
  const [repoName, setRepoName] = useState("");
  const [repoOwner, setRepoOwner] = useState("");
  const [defaultBranch, setDefaultBranch] = useState("main");

  const createRepo = trpc.repositories.create.useMutation({
    onSuccess: () => {
      toast.success("Repository connected successfully!");
      utils.repositories.list.invalidate();
      setIsDialogOpen(false);
      setRepoUrl("");
      setRepoName("");
      setRepoOwner("");
      setDefaultBranch("main");
    },
    onError: (error) => {
      toast.error(`Failed to connect repository: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!repoUrl || !repoName || !repoOwner) {
      toast.error("Please fill in all required fields");
      return;
    }

    createRepo.mutate({
      repoUrl,
      repoName,
      repoOwner,
      defaultBranch,
    });
  };

  const parseGitHubUrl = (url: string) => {
    try {
      const match = url.match(/github\.com\/([^\/]+)\/([^\/]+)/);
      if (match) {
        setRepoOwner(match[1] || "");
        setRepoName(match[2]?.replace(/\.git$/, "") || "");
      }
    } catch (error) {
      // Ignore parsing errors
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Repositories</h1>
          <p className="text-muted-foreground">
            Manage GitHub repositories for Cursor agent integration
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Connect Repository
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Connect GitHub Repository</DialogTitle>
              <DialogDescription>
                Add a repository where Cursor agent can create pull requests
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="repoUrl">Repository URL *</Label>
                <Input
                  id="repoUrl"
                  placeholder="https://github.com/username/repo-name"
                  value={repoUrl}
                  onChange={(e) => {
                    setRepoUrl(e.target.value);
                    parseGitHubUrl(e.target.value);
                  }}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="repoOwner">Owner *</Label>
                  <Input
                    id="repoOwner"
                    placeholder="username"
                    value={repoOwner}
                    onChange={(e) => setRepoOwner(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="repoName">Repository Name *</Label>
                  <Input
                    id="repoName"
                    placeholder="repo-name"
                    value={repoName}
                    onChange={(e) => setRepoName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="defaultBranch">Default Branch</Label>
                <Input
                  id="defaultBranch"
                  placeholder="main"
                  value={defaultBranch}
                  onChange={(e) => setDefaultBranch(e.target.value)}
                />
              </div>

              <div className="flex gap-4">
                <Button
                  type="submit"
                  disabled={createRepo.isPending}
                  className="flex-1"
                >
                  {createRepo.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    "Connect Repository"
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {repositories && repositories.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Github className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Repositories Connected</h3>
            <p className="text-sm text-muted-foreground text-center max-w-md mb-6">
              Connect a GitHub repository to allow Cursor agent to create pull requests with code changes
            </p>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Connect Your First Repository
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Connect GitHub Repository</DialogTitle>
                  <DialogDescription>
                    Add a repository where Cursor agent can create pull requests
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="repoUrl">Repository URL *</Label>
                    <Input
                      id="repoUrl"
                      placeholder="https://github.com/username/repo-name"
                      value={repoUrl}
                      onChange={(e) => {
                        setRepoUrl(e.target.value);
                        parseGitHubUrl(e.target.value);
                      }}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="repoOwner">Owner *</Label>
                      <Input
                        id="repoOwner"
                        placeholder="username"
                        value={repoOwner}
                        onChange={(e) => setRepoOwner(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="repoName">Repository Name *</Label>
                      <Input
                        id="repoName"
                        placeholder="repo-name"
                        value={repoName}
                        onChange={(e) => setRepoName(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="defaultBranch">Default Branch</Label>
                    <Input
                      id="defaultBranch"
                      placeholder="main"
                      value={defaultBranch}
                      onChange={(e) => setDefaultBranch(e.target.value)}
                    />
                  </div>

                  <div className="flex gap-4">
                    <Button
                      type="submit"
                      disabled={createRepo.isPending}
                      className="flex-1"
                    >
                      {createRepo.isPending ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Connecting...
                        </>
                      ) : (
                        "Connect Repository"
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {repositories?.map((repo) => (
            <Card key={repo.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <Github className="h-5 w-5" />
                    <CardTitle className="text-lg">{repo.repoName}</CardTitle>
                  </div>
                  {repo.isActive && (
                    <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20">
                      Active
                    </Badge>
                  )}
                </div>
                <CardDescription>
                  {repo.repoOwner}/{repo.repoName}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <GitBranch className="h-4 w-4" />
                  <span>Default branch: {repo.defaultBranch}</span>
                </div>

                <div className="text-xs text-muted-foreground">
                  Connected {formatDistanceToNow(new Date(repo.createdAt), { addSuffix: true })}
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => window.open(repo.repoUrl, '_blank')}
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    View on GitHub
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
