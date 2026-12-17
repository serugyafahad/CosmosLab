using System;
using System.IO;
using System.Windows.Forms;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Web.WebView2.Core;

static class CosmosLab {
    [STAThread]
    static void Main() {
        Application.EnableVisualStyles();
        using var form = new Form { Text = "CosmosLab", Width = 1200, Height = 820 };
        var view = new WebView2 { Dock = DockStyle.Fill };
        form.Controls.Add(view);
        form.Shown += async (_, _) => {
            try {
                var data = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "CosmosLab");
                var env = await CoreWebView2Environment.CreateAsync(userDataFolder: data);
                await view.EnsureCoreWebView2Async(env);
                var file = new Uri(Path.Combine(AppContext.BaseDirectory, "index.html"));
                view.CoreWebView2.NavigationStarting += (_, e) => e.Cancel = e.Uri != file.AbsoluteUri;
                view.CoreWebView2.NewWindowRequested += (_, e) => e.Handled = true;
                view.CoreWebView2.ContainsFullScreenElementChanged += (_, _) => {
                    bool full = view.CoreWebView2.ContainsFullScreenElement;
                    form.FormBorderStyle = full ? FormBorderStyle.None : FormBorderStyle.Sizable;
                    form.WindowState = full ? FormWindowState.Maximized : FormWindowState.Normal;
                };
                view.Source = file;
            } catch (Exception ex) {
                MessageBox.Show("Check WebView2 Runtime and the installation folder. " + ex.Message);
                form.Close();
            }
        };
        Application.Run(form);
    }
}
