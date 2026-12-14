---
title: "Deploying Azure Container Registry (ACR) Using PowerShell (Mostly)"
description: "Create an Azure Container Registry with PowerShell, then build, push and test-run a container image using ACR Tasks from Cloud Shell."
date: 2024-02-29
---
A container registry stores the container images you build, much as GitHub stores source code. Docker Hub is the best-known one. Azure Container Registry (ACR) is Azure's managed registry, based on the open-source Docker Registry 2.0, and it is the natural choice if your containers already run in Azure.

Everything here is done from Azure Cloud Shell. The registry is created with PowerShell. The image build and test run use the Azure CLI, because the `Az.ContainerRegistry` module has no cmdlet equivalent to `az acr build`, and Cloud Shell has no Docker daemon, so `docker build` is not an option either.

## Prerequisites

- An Azure subscription
- [Azure Cloud Shell](https://learn.microsoft.com/en-us/azure/cloud-shell/get-started/classic?tabs=azurecli), set to the PowerShell environment

## Create a resource group

A resource group holds related resources that share a lifecycle. Substitute your own name and location.

```powershell
New-AzResourceGroup -Name MyResourceGroup -Location "East US"
```

![Cloud Shell output of New-AzResourceGroup showing MyResourceGroup in eastus with ProvisioningState Succeeded](/writing/deploying-azure-container-registry-acr-using-powershell-mostly/1.png)

## Deploy the registry

Create the registry in that resource group. The name must be globally unique across Azure, 5 to 50 characters, letters and numbers only. Use lowercase, since the name becomes the login server hostname (`<name>.azurecr.io`).

```powershell
New-AzContainerRegistry -ResourceGroupName MyResourceGroup -Name myuniqueacr01 -Sku Basic -Location "East US"
```

![Cloud Shell output of New-AzContainerRegistry showing registry myuniqueacr01, SKU Basic, login server myuniqueacr01.azurecr.io, ProvisioningState Succeeded](/writing/deploying-azure-container-registry-acr-using-powershell-mostly/2.png)

ACR has three SKUs: Basic, Standard and Premium. They differ in included storage, throughput and features. Premium, for example, adds private endpoints, IP firewall rules and geo-replication. Basic is the cheapest and is enough for a non-production test.

## Verify the deployment

`Get-AzContainerRegistry` with no arguments lists every registry in the subscription.

```powershell
Get-AzContainerRegistry
```

![Cloud Shell output of Get-AzContainerRegistry listing the myuniqueacr01 registry](/writing/deploying-azure-container-registry-acr-using-powershell-mostly/3.png)

## Build and publish an image

The test image is a small Flask app that returns a greeting and the hostname it runs on.

### The Python application

Run `code app.py` in Cloud Shell to open the editor, and add:

```python
from flask import Flask
import socket

# Initialize flask app
app = Flask(__name__)
# Create default route for flask app
@app.route('/')
def hello_world():
    hostname = socket.gethostname()
    return f'Hello, World! This is running on host: {hostname}'
if __name__ == '__main__':
    app.run(host='0.0.0.0', port=80)
```

`host='0.0.0.0'` and `port=80` matter. Flask's default is `127.0.0.1:5000`, which is unreachable from outside the container and does not match the port the Dockerfile exposes.

![Cloud Shell code editor with app.py open, containing the Flask application](/writing/deploying-azure-container-registry-acr-using-powershell-mostly/4.png)

Run `code requirements.txt` and add the one dependency. Pin a version here if you need a specific one.

```text
flask
```

![Cloud Shell code editor with requirements.txt open, containing the single line flask](/writing/deploying-azure-container-registry-acr-using-powershell-mostly/5.png)

### The Dockerfile

Create a file named `Dockerfile` in the same directory (`code Dockerfile`):

```dockerfile
# Use an official Python runtime as a parent image
FROM python:3.8-slim
# Set the working directory in the container
WORKDIR /app
# Copy the current directory contents into the container at /app
COPY . /app
# Install any needed packages specified in requirements.txt
RUN pip install --trusted-host pypi.python.org -r requirements.txt
# Make port 80 available to the world outside this container
EXPOSE 80
# Define environment variable
ENV NAME World
# Run app.py when the container launches
CMD ["python", "app.py"]
```

![Cloud Shell code editor with the Dockerfile open](/writing/deploying-azure-container-registry-acr-using-powershell-mostly/6.png)

### Build and push with ACR Tasks

From the directory containing the application and the Dockerfile, run:

```bash
az acr build --registry myuniqueacr01 --image helloworld:latest --file ./Dockerfile .
```

`az acr build` uploads the directory to ACR, builds the image there and pushes it to the registry in one step. `--registry` takes the registry name (`myuniqueacr01`), not the login server (`myuniqueacr01.azurecr.io`).

### Verify the image

List the repositories in the registry. `helloworld` should be there.

```powershell
Get-AzContainerRegistryRepository -RegistryName myuniqueacr01
```

## Run the image as a test

`az acr run` starts the image as a one-off ACR task and streams its logs. `$Registry` is an ACR Tasks variable that resolves to the registry's login server. The single quotes stop PowerShell from expanding it first. `/dev/null` tells the task there is no source context to upload.

```bash
az acr run --registry myuniqueacr01 --cmd '$Registry/helloworld:latest' /dev/null --timeout 60
```

The log should show Flask starting up. A web server never exits on its own, so `--timeout 60` ends the run after a minute, and the run is reported as timed out. Without it the task keeps running until the default timeout.

## Clean up

Delete the resource group to stop incurring charges. This removes the registry and its images.

```powershell
Remove-AzResourceGroup -Name MyResourceGroup
```

## Next steps

The same cmdlets and CLI commands can run as steps in a CI/CD pipeline such as GitHub Actions. From here:

- Attach the registry to an Azure Kubernetes Service (AKS) cluster so the cluster can pull from it.
- Build and push images to ACR from a CI/CD pipeline.
