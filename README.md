# Aurora Christmas

![A glowing Christmas tree and gifts beneath the northern lights, with photo controls and a hand gesture guide](docs/aurora-christmas.png)

Explore a 3D Christmas tree, add up to ten photos and reveal a holiday greeting. The on-screen controls work without enabling the camera.

## Run locally

From the repository folder, start a local server with Python 3.

~~~sh
python -m http.server 8000 --bind 127.0.0.1
~~~

Open [localhost:8000](http://localhost:8000/). Keep the JavaScript files, hand-tracking model and WebAssembly assets together.

## Optional gestures

Choose **Enable gestures** and allow camera access to use the gesture controls.

| Gesture | Action |
| --- | --- |
| Open palm facing the camera | Open the tree |
| Fist | Restore the tree |
| Back of the hand | Swirl the snow |
| Pick up | View a photo |
| Finger heart | Toggle the greeting |
| Swipe | Rotate the cloud |

See the [license](LICENSE) for terms.
