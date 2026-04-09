import { CommonModule } from '@angular/common';
import { Component, OnDestroy, signal } from '@angular/core';

declare var cordova: any;
declare var window: any;

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnDestroy {
  files = signal<any[]>([]);
  input = signal<string>('');
  textInput = signal<string>('');
  selectedFile = signal<File | null>(null);
  imageFile = signal<File | null>(null);
  imagePreview = signal<string>('');
  
  constructor() {
    // devicereadyイベント後にCordova APIを呼ぶ
    document.addEventListener('deviceready', () => this.onDeviceReady(), false);
  }

  onDeviceReady() {
    window.resolveLocalFileSystemURL(cordova.file.dataDirectory, (entries: any) => {
      const reader = entries.createReader();
      reader.readEntries((file: any[]) => {
        this.files.set(file);
      }, (err: any) => {
        alert('file error: ' + err);
      });
    }, (err: any) => {
      alert('resolve error: ' + err);
    });
  }

  setInput($event: Event) {
    this.input.set(($event.target as HTMLTextAreaElement).value);
  }

  overwrite(){
    const text = this.input();
    window.resolveLocalFileSystemURL(cordova.file.dataDirectory, (entries: any) => {
      entries.getFile('test.txt', { create: true, exclusive: false }, (fileEntry: any) => {
        fileEntry.createWriter((fileWriter: any) => {
          alert('fileWriter success: ' + typeof fileWriter);
          fileWriter.onwriteend = () => {
            alert('Write completed.');
          };
          fileWriter.onerror = (e: any) => {
            alert('Write failed: ' + e.toString());
          };
          fileWriter.write(text);
        }, (err: any) => {
            alert('createWriter error: ' + err);
        });
      }, (err: any) => {
        alert('getFile error: ' + err);
      });
    }, (err: any) => {
      alert('overwrite error: ' + err);
    });
  }
  add(){
    const text = this.input();
    window.resolveLocalFileSystemURL(cordova.file.dataDirectory, (entries: any) => {
      entries.getFile('test.txt', { create: true, exclusive: false }, (fileEntry: any) => {
        fileEntry.createWriter((fileWriter: any) => {
          fileWriter.onwriteend = () => {
            alert('Write completed.');
          };
          fileWriter.onerror = (e: any) => {
            alert('Write failed: ' + e.toString());
          };
          fileWriter.seek(fileWriter.length);
          fileWriter.write(text);
        }, (err: any) => {
            alert('createWriter error: ' + err);
        });
      }, (err: any) => {
        alert('getFile error: ' + err);
      });
    }, (err: any) => {
      alert('add error: ' + err);
    });
  }
  deleteText(){
    window.resolveLocalFileSystemURL(cordova.file.dataDirectory+'test.txt', (entries: any) => {
      entries.remove(()=>{
        alert('delete success');
      });
    }, (err: any) => {
      alert('remove error: ' + err);
    });
    this.input.set('');
    this.textInput.set('');
  }
  loadText() {
    window.resolveLocalFileSystemURL(cordova.file.dataDirectory + 'test.txt', (fileEntry: any) => {
      fileEntry.file((file: any) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          alert('Read completed: ' + reader.result);
          this.textInput.set(reader.result?.toString() || '');
        };
        reader.onerror = (e: any) => {
          alert('Read failed: ' + e.toString());
        };
        reader.readAsText(file);
      }, (err: any) => {
        alert('file error: ' + err);
      });
    }, (err: any) => {
      alert('resolve error: ' + err);
    });
  }

  onFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;
    
    const file = input.files[0];
    this.imageFile.set(file);

    // プレビューが必要な場合
    const reader = new FileReader();
    reader.onloadend = () => {
      this.imagePreview.set(reader.result as string);
    };
    reader.readAsDataURL(file);
  }

  saveImage(){
    alert('save image');
    const file = this.imageFile();
    if (!file) {
      alert('No image selected.');
      return;
    }
    window.resolveLocalFileSystemURL(cordova.file.dataDirectory, (dirEntry: any) => {
      dirEntry.getFile(file.name, { create: true, exclusive: false }, (fileEntry: any) => {
        fileEntry.createWriter((fileWriter: any) => {
          fileWriter.onwriteend = () => {
            alert('Image saved successfully.');
          };
          fileWriter.onerror = (e: any) => {
            alert('Failed to save image: ' + e.toString());
          };
          fileWriter.write(file);
        }, (err: any) => {
            alert('createWriter error: ' + err);
        });
      }, (err: any) => {
        alert('getFile error: ' + err);
      });
    }, (err: any) => {
      alert('resolve error: ' + err);
    });
  }

  ngOnDestroy(): void {
    console.log('Destroying AppComponent.');
  }
}
