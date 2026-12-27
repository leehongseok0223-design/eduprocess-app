// Runs inside the Eduprocess MSIX. The Store owns both the download and installation.
using System;
using System.Runtime.InteropServices;
using System.Threading.Tasks;
using System.Windows.Forms;
using Windows.ApplicationModel;
using Windows.Services.Store;

internal static class StoreUpdate
{
    [ComImport, Guid("3E68D4BD-7135-4D10-8018-9FB6D9F33FA1")]
    [InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    private interface IInitializeWithWindow { void Initialize(IntPtr hwnd); }

    private static async Task<string> Run(string action, Form owner)
    {
        if (Package.Current.Id.FamilyName != "hongseoklee.Eduprocess_38hn3j1hyq86c")
            throw new InvalidOperationException();

        var context = StoreContext.GetDefault();
        ((IInitializeWithWindow)(object)context).Initialize(owner.Handle);
        var query = context.GetAppAndOptionalStorePackageUpdatesAsync();
        var queried = new TaskCompletionSource<bool>();
        query.Completed = (operation, status) => queried.TrySetResult(true);
        await queried.Task;
        var packages = query.GetResults();
        if (packages.Count == 0) return "current";
        if (action == "check") return "available";

        // Windows reuses the package fetched by RequestDownloadStorePackageUpdatesAsync.
        var request = action == "download"
            ? context.RequestDownloadStorePackageUpdatesAsync(packages)
            : context.RequestDownloadAndInstallStorePackageUpdatesAsync(packages);
        var completed = new TaskCompletionSource<bool>();
        if (action == "download")
        {
            int last = -1;
            request.Progress = (operation, status) => {
                int value = Math.Min(100, (int)(status.PackageDownloadProgress * 100));
                if (value > last) { Console.WriteLine(value); last = value; }
            };
        }
        request.Completed = (operation, status) => completed.TrySetResult(true);
        await completed.Task;
        var result = request.GetResults().OverallState;
        if (result == StorePackageUpdateState.Canceled) return "cancelled";
        if (result != StorePackageUpdateState.Completed) throw new InvalidOperationException();
        return action == "download" ? "ready" : "installed";
    }

    // A desktop StoreContext needs a UI thread, an owner HWND and a message loop.
    [STAThread]
    private static int Main(string[] args)
    {
        if (args.Length != 1 || (args[0] != "check" && args[0] != "download" && args[0] != "install")) return 2;
        int exit = 1;
        using (var owner = new Form { Text = "Eduprocess", ShowInTaskbar = false })
        {
            var handle = owner.Handle;
            owner.BeginInvoke(new Action(async () => {
                try
                {
                    Console.WriteLine(await Run(args[0], owner));
                    exit = 0;
                }
                catch (Exception)
                {
                    if (args[0] == "install")
                        MessageBox.Show(owner, "Microsoft Store에서 업데이트를 다시 확인해 주세요.\nPlease retry the update in Microsoft Store.", "Eduprocess");
                }
                finally { Application.ExitThread(); }
            }));
            Application.Run();
        }
        return exit;
    }
}
